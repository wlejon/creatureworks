// Small sums with places and turns, for bodies, coverings and motion alike.
export const V = {
    add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
    dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    len: (a) => Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]), unit: (a) => { const l = Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
    mix: (a, b, t) => a.map((v, i) => v + (b[i] - v) * t),
};
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
/** 0 at a, 1 at b (which may be the lesser), eased at both. */
export const smooth = (a, b, t) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); };
export const random = (seed) => { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

// ── Turns, as nine numbers in rows ───────────────────────────────────────────
export const ONE = [1, 0, 0, 0, 1, 0, 0, 0, 1];
export const mul = (a, b) => { const o = new Array(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[3 * i + j] = a[3 * i] * b[j] + a[3 * i + 1] * b[3 + j] + a[3 * i + 2] * b[6 + j]; return o; };
export const turn = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
/** The other way about: from the world into the turn's own frame. */
export const back = (m, v) => [m[0] * v[0] + m[3] * v[1] + m[6] * v[2], m[1] * v[0] + m[4] * v[1] + m[7] * v[2], m[2] * v[0] + m[5] * v[1] + m[8] * v[2]];
export const about = (k, a) => { const c = Math.cos(a), s = Math.sin(a), d = 1 - c, [x, y, z] = k; return [c + x * x * d, x * y * d - z * s, x * z * d + y * s, y * x * d + z * s, c + y * y * d, y * z * d - x * s, z * x * d - y * s, z * y * d + x * s, c + z * z * d]; };
export const rx = (a) => about([1, 0, 0], a), ry = (a) => about([0, 1, 0], a), rz = (a) => about([0, 0, 1], a);
/** A nod (x), then a turn to its left (y) of that, rolled first (z). */
export const euler = (x, y = 0, z = 0) => mul(ry(y), mul(rx(x), rz(z)));
/** The least turn that takes unit a to unit b. */
export const swing = (a, b) => { const v = V.cross(a, b), c = V.dot(a, b), k = 1 / (1 + Math.max(c, -0.9999)); return [c + k * v[0] * v[0], k * v[0] * v[1] - v[2], k * v[0] * v[2] + v[1], k * v[0] * v[1] + v[2], c + k * v[1] * v[1], k * v[1] * v[2] - v[0], k * v[0] * v[2] - v[1], k * v[1] * v[2] + v[0], c + k * v[2] * v[2]]; };
/** The turn whose z is `ahead` and whose y is as near `up` as may be. */
export const facing = (ahead, up = [0, 1, 0]) => { const z = V.unit(ahead), x = V.unit(V.cross(up, z)), y = V.cross(z, x); return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]; };
/** Keys [t, value] -> a smooth way through them that never overshoots (Fritsch-Carlson). */
export function keys(...K) {
    const n = K.length, d = [], m = new Array(n).fill(0); for (let i = 0; i + 1 < n; i++) d.push((K[i + 1][1] - K[i][1]) / (K[i + 1][0] - K[i][0]));
    for (let i = 1; i + 1 < n; i++) if (d[i - 1] * d[i] > 0) { const a = K[i][0] - K[i - 1][0], b = K[i + 1][0] - K[i][0]; m[i] = 3 * (a + b) / ((2 * b + a) / d[i - 1] + (b + 2 * a) / d[i]); }
    return (t) => { if (t <= K[0][0]) return K[0][1]; if (t >= K[n - 1][0]) return K[n - 1][1]; let i = 0; while (t > K[i + 1][0]) i++; const h = K[i + 1][0] - K[i][0], u = (t - K[i][0]) / h, u2 = u * u, u3 = u2 * u; return K[i][1] * (2 * u3 - 3 * u2 + 1) + K[i + 1][1] * (3 * u2 - 2 * u3) + h * (m[i] * (u3 - 2 * u2 + u) + m[i + 1] * (u3 - u2)); };
}
/** Rows of numbers drawn out into n + 1 through a smooth curve (Catmull-Rom). */
export const drawn = (rows, n) => Array.from({ length: n + 1 }, (_, k) => { const f = k / n * (rows.length - 1), i = Math.min(rows.length - 2, Math.floor(f)), t = f - i, [a, b, c, d] = [-1, 0, 1, 2].map((e) => rows[clamp(i + e, 0, rows.length - 1)]); return b.map((v, j) => v + 0.5 * t * (c[j] - a[j] + t * (2 * a[j] - 5 * v + 4 * c[j] - d[j] + t * (3 * (v - c[j]) + d[j] - a[j])))); });
