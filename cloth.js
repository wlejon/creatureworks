// One that is nothing but cloth: a hooded cloak on a body that is never drawn (and is not there when the cloth falls open).
//   const W = worn(score) -> { time, rate, N, M, R, steps, P (Float32Array, 3 a thread a step), E (16 a step: its head's place, its 3 ways, how bright, lids, slant, share of will), said }
// The cloth is one sheet, M threads across by R down: open all down its front, folded over the crown of its head and joined there, gathered at its neck and held by a clasp, wide at its hem.
// It is moved by very small steps (XPBD, Macklin et al.): it hardly stretches, bends easily, lies on what is in it, on the ground and on itself, and the air drags on it.
// score: { time, before: s it hangs before it begins, heap: s it lies before it begins, place: [[t, x, z, yaw]], wind: [[t, x, z, over]], gusts, parts: { channel: [[t, value, over]] } }, channels: see REST.
const TAU = 2 * Math.PI, mix = (a, b, t) => a + (b - a) * t; export const ease = (t) => { const u = Math.max(0, Math.min(1, t)); return u * u * (3 - 2 * u); };
export const keyed = (keys, rest) => (t) => { let v = rest; for (const [at, to, over = 0.5] of keys) { if (t <= at) break; v = mix(v, to, ease((t - at) / over)); } return v; };
export const mul = (a, b) => { const o = new Array(9); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[3 * r + c] = a[3 * r] * b[c] + a[3 * r + 1] * b[3 + c] + a[3 * r + 2] * b[6 + c]; return o; }, app = (m, v) => [0, 1, 2].map((r) => m[3 * r] * v[0] + m[3 * r + 1] * v[1] + m[3 * r + 2] * v[2]), add = (a, b) => a.map((v, i) => v + b[i]);
export const rx = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }, ry = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }, rz = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
/** What it does with the body it has not got. up: 1 standing, 0 sunk in the ground; will: how firmly its hood and clasp are held; look, nod, tilt: its head; lean, sway, twist: its trunk;
 * lx ly lz, rx ry rz: its hands from their shoulders, out, up, ahead (m); glow, lidl, lidr (1: shut), slant (above 0: sorry, below: cross), breath, shiver. */
const OWN = { up: 1, will: 1, look: 0, nod: 0, tilt: 0, lean: 0, sway: 0, twist: 0, lx: 0.09, ly: -0.5, lz: 0.06, rx: 0.09, ry: -0.5, rz: 0.06, glow: 1, lidl: 0, lidr: 0, slant: 0, breath: 1, shiver: 0, grip: 1 };
const SOON = { lidl: 60, lidr: 60, glow: 30, will: 40 };
export const M = 120, HOOD = 0.46, LONG = 1.96, STEP = 0.021, R = Math.round(LONG / STEP) + 1, GRIP = Math.round((HOOD + 0.6) / STEP);
/** How wide the sheet is, so far down from the fold of its hood (m). */
export const broad = (s) => (s < HOOD ? mix(0.74, 0.64, ease((s - 0.2) / (HOOD - 0.2))) : 0.64 + 2.35 * (s - HOOD) ** 0.82);

/** Its body at a time: everything drawn in by springs, so that it overshoots a little and comes to rest. */
export function acted(score, rate, REST = OWN, QUICK = SOON) {
    const from = -(score.before ?? 1.5) - (score.heap ?? 0), n = Math.ceil((score.time - from) * rate) + 2, names = Object.keys(REST), ch = names.map((k) => keyed(score.parts?.[k] ?? [], REST[k])), all = [...ch], place = score.place ?? [[0, 0, 0, 0]], wind = score.wind ?? [];
    const way = (e) => (t) => { let v = place[0][e + 1] ?? 0; for (let i = 1; i < place.length; i++) { const a = place[i - 1], b = place[i]; if (t <= a[0]) break; v = mix(a[e + 1] ?? 0, b[e + 1] ?? 0, ease((t - a[0]) / (b[0] - a[0]))); } return v; }; all.push(way(0), way(1), way(2));
    const blown = (e) => keyed(wind.map(([t, x, z, over]) => [t, e ? z : x, over ?? 0.8]), 0); all.push(blown(0), blown(1)); names.push('x', 'z', 'yaw', 'wx', 'wz');
    const A = new Float32Array(n * names.length), v = new Float64Array(names.length), p = all.map((f) => f(0.1)), dt = 1 / rate, of = Object.fromEntries(names.map((k, i) => [k, i]));
    if (score.heap) p[of.up] = 1;
    for (let s = 0; s < n; s++) { const t = from + s * dt; for (let k = 0; k < names.length; k++) { let to = all[k](Math.max(0.1, t)); /* (what is asked of it at 0 is so from the first) */ if (t < 0 && score.heap) { if (names[k] === 'up') to = t < -score.heap ? 1 : all[k](0.1); if (names[k] === 'will') to = t < -score.heap ? 1 : 0; } const w = QUICK[names[k]] ?? (names[k] === 'up' ? 6 : 9), z = QUICK[names[k]] ? 1 : 0.72; const h = dt / 4; for (let q = 0; q < 4; q++) { v[k] += h * (w * w * (to - p[k]) - 2 * z * w * v[k]); p[k] += h * v[k]; } A[s * names.length + k] = p[k]; } }
    return { A, of, n, from, wide: names.length };
}
/** Where the parts of its body are, from its channels `c(name)`. */
function bodied(c, t) {
    const breath = c('breath') * Math.sin(TAU * t / 4.1), shiver = c('shiver'), Y = ry(c('yaw')), B = mul(Y, mul(rz(-c('sway')), mul(rx(c('lean')), ry(c('twist'))))), float = 0.02 * breath, hips = [c('x'), 0.88 + float + (c('up') - 1) * 1.85, c('z')];
    const jit = (f, k) => 0.006 * shiver * Math.sin(TAU * f * t + k), at = (v) => add(hips, app(B, v)), chest = at([jit(11, 0), 0.3, 0]), neck = at([jit(11, 1), 0.5 + 0.008 * breath, 0.0]), H = mul(B, mul(ry(c('look')), mul(rx(c('nod') + 0.02 * breath + 0.3 * jit(13, 2)), rz(c('tilt'))))), head = add(neck, app(H, [0, 0.185, 0.035]));
    const arms = [1, -1].map((s) => {
        const k = s > 0 ? 'l' : 'r', sh = [0.165 * s, 0.415 + 0.07 * Math.max(0, c(`${k}y`) + 0.1) + 0.006 * breath, 0], to = [s * c(`${k}x`), c(`${k}y`), c(`${k}z`)], d = Math.hypot(...to), A = 0.3, F = 0.33, D = Math.max(0.12, Math.min(A + F - 0.01, d)), w = to.map((v) => v / (d || 1));
        const pole = [0.75 * s, -0.55, -0.5], g = pole[0] * w[0] + pole[1] * w[1] + pole[2] * w[2], o = pole.map((v, i) => v - g * w[i]), l = Math.hypot(...o) || 1, a = (A * A - F * F + D * D) / (2 * D), h = Math.sqrt(Math.max(0, A * A - a * a)), el = sh.map((v, i) => v + w[i] * a + o[i] / l * h), hand = sh.map((v, i) => v + w[i] * D + jit(12, 3 + i) * 2);
        return [at(sh), at(el), at(hand)];
    });
    return { hips, chest, neck, head, H, B, arms };
}
/** What the cloth lies on: round bars, [a, b, radius at a, radius at b]. */
const bars = (b) => [[b.head, b.head, 0.085, 0.085], [b.neck, b.chest, 0.07, 0.125], [b.chest, b.hips, 0.125, 0.12], ...b.arms.flatMap(([s, e, h]) => [[b.chest, s, 0.1, 0.075], [s, e, 0.07, 0.05], [e, h, 0.05, 0.035]])];

function edges() {
    const a = [], b = [], rest = [], soft = [], W = (j) => broad(j * STEP) / (M - 1), put = (p, q, l, k) => { a.push(p); b.push(q); rest.push(l); soft.push(k); };
    for (let j = 0; j < R; j++) for (let i = 0; i < M; i++) { const p = j * M + i, w = W(j), off = i - (M - 1) / 2;
        if (i + 1 < M) put(p, p + 1, w, 1); if (j + 1 < R) { const run = Math.hypot(STEP, 0); put(p, p + M, run, 1); const d = Math.hypot(STEP, 0.5 * (w + W(j + 1))); if (i + 1 < M) put(p, p + M + 1, d, 0.25); if (i > 0) put(p, p + M - 1, d, 0.25); }
        if (i + 4 < M && w < 0.012) put(p, p + 4, 4 * w, 0.02); else if (i + 2 < M) put(p, p + 2, 2 * w, 0.012); if (j + 2 < R) put(p, p + 2 * M, 2 * STEP, 0.02); }
    // (Its hood, folded over its crown, is one with its other half there.)
    for (let i = 0; i < M / 2; i++) { put(i, M - 1 - i, 0.0015, 1); put(M + i, M + M - 1 - i, 1.7 * STEP, 0.15); }
    return { a: Int32Array.from(a), b: Int32Array.from(b), rest: Float64Array.from(rest), soft: Float64Array.from(soft), n: a.length };
}
function pull(X, I, J, L, S, n) { for (let k = 0; k < n; k++) { const i = 3 * I[k], j = 3 * J[k], a = X[j] - X[i], b = X[j + 1] - X[i + 1], c = X[j + 2] - X[i + 2], l = Math.sqrt(a * a + b * b + c * c) + 1e-12, g = 0.5 * S[k] * (l - L[k]) / l; X[i] += g * a; X[i + 1] += g * b; X[i + 2] += g * c; X[j] -= g * a; X[j + 1] -= g * b; X[j + 2] -= g * c; } }
function faces(X, N) { for (let j = 0; j < R; j++) for (let i = 0; i < M; i++) { const p = j * M + i, l = 3 * (i ? p - 1 : p), r = 3 * (i + 1 < M ? p + 1 : p), u = 3 * (j ? p - M : p), d = 3 * (j + 1 < R ? p + M : p), a = X[r] - X[l], b = X[r + 1] - X[l + 1], c = X[r + 2] - X[l + 2], e = X[d] - X[u], f = X[d + 1] - X[u + 1], g = X[d + 2] - X[u + 2], x = b * g - c * f, y = c * e - a * g, z = a * f - b * e, n = Math.sqrt(x * x + y * y + z * z) + 1e-12; N[3 * p] = x / n; N[3 * p + 1] = y / n; N[3 * p + 2] = z / n; } }
/** On by one small step: its weight, the air on it (which pushes across it, and hardly along it). */
function go(X, V, Y, N, n, dt, wx, wz, t, gusty) {
    for (let i = 0; i < n; i++) { const p = 3 * i, g = gusty * (0.6 * Math.sin(2.3 * X[p] + 1.7 * X[p + 2] - 5.1 * t) + 0.5 * Math.sin(5.1 * X[p + 1] + 3.3 * X[p] - 9.7 * t + 1.3)), a = wx * (1 + g) - V[p], b = 0.25 * gusty * g - V[p + 1], c = wz * (1 + g) - V[p + 2], across = a * N[p] + b * N[p + 1] + c * N[p + 2], k = Math.min(0.5, 3.4 * dt * (0.6 + Math.abs(across))) * across, d = 0.35 * dt;
        V[p] += k * N[p] + d * a; V[p + 1] += k * N[p + 1] + d * b - 9.81 * dt; V[p + 2] += k * N[p + 2] + d * c; for (let e = 0; e < 3; e++) { Y[p + e] = X[p + e]; X[p + e] += dt * V[p + e]; } }
}
/** Out of what is in it, held a little by what it lies on, which carries it along (Q: the bar a step ago). */
/** Which threads are caught with something between them: drawn out far past their length. They go through it, back to where they belong. */
function caught(X, F) { for (let i = 0; i < F.length; i++) if (F[i]) F[i]--; for (let j = 0; j < R; j++) { const w = Math.max(0.011, WIDTHS[j]), far = (1.7 * w) ** 2, down = (1.6 * STEP) ** 2; for (let i = 0; i < M; i++) { const p = j * M + i, q = 3 * p; if (i + 1 < M) { const a = X[q + 3] - X[q], b = X[q + 4] - X[q + 1], c = X[q + 5] - X[q + 2]; const l = a * a + b * b + c * c; if (l > far) { /* (and those about it, or they hold it there) */ const g = l > 2 * far ? 7 : 0; for (let y = Math.max(0, j - g); y <= Math.min(R - 1, j + g); y++) for (let x = Math.max(0, i - g); x <= Math.min(M - 1, i + 1 + g); x++) F[y * M + x] = 6; } } if (j + 1 < R) { const r = q + 3 * M, a = X[r] - X[q], b = X[r + 1] - X[q + 1], c = X[r + 2] - X[q + 2]; if (a * a + b * b + c * c > down) { F[p] = 6; F[p + M] = 6; } } } } }
function lies(X, Y, n, C, Q, many, F) {
    for (let k = 0; k < many; k++) { const o = 8 * k, ax = C[o], ay = C[o + 1], az = C[o + 2], bx = C[o + 3] - ax, by = C[o + 4] - ay, bz = C[o + 5] - az, ra = C[o + 6], rb = C[o + 7], l2 = bx * bx + by * by + bz * bz + 1e-12, top = Math.max(ra, rb) + 0.02, lx = Math.min(0, bx) + ax - top, hx = Math.max(0, bx) + ax + top, ly = Math.min(0, by) + ay - top, hy = Math.max(0, by) + ay + top, lz = Math.min(0, bz) + az - top, hz = Math.max(0, bz) + az + top, qx = Q[o] - ax, qy = Q[o + 1] - ay, qz = Q[o + 2] - az, sx = Q[o + 3] - C[o + 3], sy = Q[o + 4] - C[o + 4], sz = Q[o + 5] - C[o + 5];
        for (let i = 0; i < n; i++) { const p = 3 * i, x = X[p], y = X[p + 1], z = X[p + 2]; if (F[i] || x < lx || x > hx || y < ly || y > hy || z < lz || z > hz) continue; const u = Math.max(0, Math.min(1, ((x - ax) * bx + (y - ay) * by + (z - az) * bz) / l2)), a = x - ax - u * bx, b = y - ay - u * by, c = z - az - u * bz, r = ra + (rb - ra) * u + 0.008, d = a * a + b * b + c * c; if (d >= r * r || d < 1e-10) continue;
            const l = Math.sqrt(d), g = (r - l) / l, nx = a / l, ny = b / l, nz = c / l; X[p] += g * a; X[p + 1] += g * b; X[p + 2] += g * c; const mx = X[p] - Y[p] + qx + u * (sx - qx), my = X[p + 1] - Y[p + 1] + qy + u * (sy - qy), mz = X[p + 2] - Y[p + 2] + qz + u * (sz - qz), m = mx * nx + my * ny + mz * nz, tx = mx - m * nx, ty = my - m * ny, tz = mz - m * nz, s = Math.sqrt(tx * tx + ty * ty + tz * tz) + 1e-12, f = Math.min(1, 0.45 * (r - l) / s); X[p] -= f * tx; X[p + 1] -= f * ty; X[p + 2] -= f * tz; } }
}
function grounded(X, Y, n) { for (let i = 0; i < n; i++) { const p = 3 * i; if (X[p + 1] < 0.007) { X[p + 1] = 0.007; X[p] = Y[p] + 0.35 * (X[p] - Y[p]); X[p + 2] = Y[p + 2] + 0.35 * (X[p + 2] - Y[p + 2]); } } }
// --- on itself: those near one another that are not neighbours in the sheet are kept apart ---
const THICK = 0.0125, NEAR = 0.027, CELLS = 1 << 15;
function pairs(X, n, I, J, L, head, next) {
    head.fill(-1); const c = 1 / NEAR; let m = 0; const hash = (x, y, z) => ((Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)) >>> 0) & (CELLS - 1);
    for (let i = 0; i < n; i++) { const x = Math.floor(X[3 * i] * c), y = Math.floor(X[3 * i + 1] * c), z = Math.floor(X[3 * i + 2] * c), ri = Math.floor(i / M), ci = i - ri * M, wi = WIDTHS[ri];
        for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) for (let j = head[hash(x + dx, y + dy, z + dz)]; j >= 0; j = next[j]) { const a = X[3 * j] - X[3 * i], b = X[3 * j + 1] - X[3 * i + 1], e = X[3 * j + 2] - X[3 * i + 2]; if (a * a + b * b + e * e > NEAR * NEAR) continue; const rj = Math.floor(j / M), u = (j - rj * M - ci) * wi, v = (rj - ri) * STEP, flat = Math.sqrt(u * u + v * v); if (flat < 2.2 * THICK || (ri < 3 && rj < 3) || m >= I.length) continue; I[m] = i; J[m] = j; L[m++] = THICK; }
        const h = hash(x, y, z); next[i] = head[h]; head[h] = i; }
    return m;
}
const WIDTHS = Float64Array.from({ length: R }, (_, j) => broad(j * STEP) / (M - 1));
function apart(X, I, J, L, m) { for (let k = 0; k < m; k++) { const i = 3 * I[k], j = 3 * J[k], a = X[j] - X[i], b = X[j + 1] - X[i + 1], c = X[j + 2] - X[i + 2], d = a * a + b * b + c * c; if (d >= L[k] * L[k] || d < 1e-12) continue; const l = Math.sqrt(d), g = 0.3 * (L[k] - l) / l; X[i] -= g * a; X[i + 1] -= g * b; X[i + 2] -= g * c; X[j] += g * a; X[j + 1] += g * b; X[j + 2] += g * c; } }
function speeds(X, V, Y, n, dt) { let top = 0; for (let i = 0; i < 3 * n; i++) { let v = (X[i] - Y[i]) / dt; if (v > 14) v = 14; else if (v < -14) v = -14; V[i] = v * 0.9995; if (v > top) top = v; } return top; }
/** Where the edge of its hood goes in its head's own frame, s of the way from its peak (0) to its clasp (1). */
const rim = (s) => [0.098 * Math.sin(Math.PI * Math.min(1, s) ** 0.8) ** 0.8, 0.215 - 0.385 * s ** 1.12, 0.2 - 0.13 * s ** 1.5];
/** Where the rest of its hood would like to be: w 1 at its edge, 0 down the middle of its back. */
const hooded = (s, w) => { const [x, y, z] = rim(s), X = 0.15 * Math.max(0, Math.sin(Math.PI * Math.min(0.93, s) ** 0.6)) ** 0.55 + 0.004, out = Math.sin(0.5 * Math.PI * Math.min(1, w / 0.62)), in_ = ease((w - 0.62) / 0.38); return [mix(X * out, x, in_), y + 0.035 * (1 - w) ** 2 * (1 - 2.2 * s) - 0.13 * (1 - w) ** 2.5 * (1 - s), mix(-0.15 + 0.05 * s, z, w ** 1.35)]; };

/** Its hood drawn toward that shape, less and less down to its neck. */
function hood(X, S, rows, g, H, h) { for (let j = 0; j < rows; j++) { const k = h * (1 - 0.7 * j / rows); for (let i = 0; i < M; i++) { const p = 3 * (j * M + i), a = S[p], b = S[p + 1], c = S[p + 2]; X[p] += k * (g[0] + H[0] * a + H[1] * b + H[2] * c - X[p]); X[p + 1] += k * (g[1] + H[3] * a + H[4] * b + H[5] * c - X[p + 1]); X[p + 2] += k * (g[2] + H[6] * a + H[7] * b + H[8] * c - X[p + 2]); } } }
export function worn(score) {
    const rate = 60, keep = 30, SUB = 10, dt = 1 / rate / SUB, n = M * R, act = acted(score, rate), { A, of, wide: w } = act, X = new Float64Array(3 * n), V = new Float64Array(3 * n), Y = new Float64Array(3 * n), N = new Float64Array(3 * n), E = edges(), I = new Int32Array(400000), J = new Int32Array(400000), L = new Float64Array(400000), head = new Int32Array(CELLS), next = new Int32Array(n);
    const at = (s, u) => { const i = Math.max(0, Math.min(act.n - 2, s)); return (k) => mix(A[i * w + of[k]], A[(i + 1) * w + of[k]], u); }, first = bodied(at(0, 0), 0), steps = Math.floor(score.time * keep), P = new Float32Array(3 * n * steps), out = new Float32Array(16 * steps);
    // Laid round it to begin with: its hood over its head, then in a bell.
    for (let j = 0; j < R; j++) for (let i = 0; i < M; i++) { const s = j * STEP, wide = broad(s), a = TAU * (i / (M - 1) - 0.5) * (s < HOOD ? 0.82 : 0.97), k = Math.min(1, s / HOOD), r = s < HOOD ? 0.15 * Math.sin(0.5 * Math.PI * Math.min(1, k * 2.2)) + 0.01 : Math.max(0.19, 0.97 * wide / TAU) * Math.min(1, 0.6 + 3 * (s - HOOD)), drop = s < HOOD ? 0.17 - 0.36 * k : 0, y = s < HOOD ? first.head[1] + drop : first.neck[1] - 0.02 - Math.sqrt(Math.max(0, 1 - Math.min(0.9, (wide / TAU / Math.max(0.1, s - HOOD + 0.2)) ** 2))) * (s - HOOD); const v = app(ry(at(0, 0)('yaw')), [-r * Math.sin(a), 0, -r * Math.cos(a)]); X[3 * (j * M + i)] = first.hips[0] + v[0]; X[3 * (j * M + i) + 1] = Math.max(0.02, y); X[3 * (j * M + i) + 2] = first.hips[2] + v[2] + 0.02; }
    const many = bars(first).length, C = new Float64Array(8 * many), Q = new Float64Array(8 * many), lay = (b, D) => bars(b).forEach(([a, e, ra, rb], k) => D.set([...a, ...e, ra, rb], 8 * k)), hoodRows = Math.round(HOOD / STEP), rims = Array.from({ length: hoodRows + 1 }, (_, j) => rim(j / hoodRows)); lay(first, C);
    const shape = new Float64Array(3 * M * (hoodRows + 1)); for (let j = 0; j <= hoodRows; j++) for (let i = 0; i < M; i++) { const u = i / (M - 1), [a, b, c] = hooded(j / hoodRows, Math.abs(2 * u - 1)); shape.set([u < 0.5 ? a : -a, b, c], 3 * (j * M + i)); }
    const free = new Int32Array(n), rushed = [0, 0], said = { worst: 0, when: 0 }; let drawn = 0, crowd = 0;
    for (let f = 0; f < act.n - 2; f++) {
        const t = act.from + f / rate; crowd = pairs(X, n, I, J, L, head, next); caught(X, free);
        for (let q = 0; q < SUB; q++) {
            const c = at(f, q / SUB), b = bodied(c, t + q * dt); Q.set(C); lay(b, C); if (!(q & 1)) faces(X, N); go(X, V, Y, N, n, dt, c('wx'), c('wz'), t + q * dt, score.gusts ?? 0.25);
            // Its hood's edge and its clasp, held to its head and its chest; its crown, a little.
            const will = Math.max(0, Math.min(1, c('will'))); if (will > 0.01) { for (let j = 0; j <= hoodRows; j++) for (const s of [1, -1]) { const r = rims[j], g = b.head, H = b.H, to = [r[0] * s, r[1], r[2]]; const clasp = j > hoodRows - 3, p = clasp ? add(b.neck, app(b.B, [0.012 * s, -0.035 - 0.02 * (hoodRows - j), 0.125])) : add(g, app(H, to)), h = will ** 2 * (clasp ? 0.35 : 0.05); for (let d = 0; d < 2; d++) { const i = 3 * (j * M + (s > 0 ? d : M - 1 - d)); for (let e = 0; e < 3; e++) X[i + e] += h * (p[e] - X[i + e]); } } }
            // (Each hand has hold of its own edge of it, an arm's length down, or opening its arms would open nothing.)
            const grip = 0.16 * will ** 2 * Math.max(0, Math.min(1, c('grip'))); if (grip > 0.001) b.arms.forEach(([, , hand], k) => { for (let j = GRIP - 2; j <= GRIP + 2; j++) for (let d = 0; d < 4; d++) { const i = 3 * (j * M + (k ? M - 1 - d : d)); for (let e = 0; e < 3; e++) X[i + e] += grip * (hand[e] - (e === 1 ? (j - GRIP) * STEP : 0) - X[i + e]); } });
            if (will > 0.01) hood(X, shape, hoodRows - 3, b.head, b.H, 0.016 * will * will);
            pull(X, E.a, E.b, E.rest, E.soft, E.n); if (q & 1) apart(X, I, J, L, crowd); lies(X, Y, n, C, Q, many, free); grounded(X, Y, n); const v = speeds(X, V, Y, n, dt); if (t > 0 && v > rushed[0]) { rushed[0] = v; rushed[1] = t; }
        }
        const s = t * keep; if (t >= -1e-6 && drawn < steps && s >= drawn - 1e-6) {
            P.set(X, 3 * n * drawn); const c = at(f, 1), b = bodied(c, t); out.set([...b.head, ...b.H, c('glow'), c('lidl'), c('lidr'), c('slant')], 16 * drawn); drawn++;
            if (drawn % 15 === 0) { let sum = 0, m = 0; for (let k = 0; k < E.n; k++) if (E.soft[k] === 1 && E.rest[k] > 0.01) { const i = 3 * E.a[k], j = 3 * E.b[k]; sum += Math.abs(Math.hypot(X[i] - X[j], X[i + 1] - X[j + 1], X[i + 2] - X[j + 2]) / E.rest[k] - 1); m++; } if (sum / m > said.worst) { said.worst = sum / m; said.when = t; } }
        }
    }
    return { time: score.time, rate: keep, N: n, M, R, steps: drawn, P, E: out, said: { ...said, rushed, crowd } };
}
