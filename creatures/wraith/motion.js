// How the wraith goes: a hooded cloak, and long strips of linen under it, on a body that is not there. The body is told what to do (acts/wraiths.js); the cloth is not told anything.
//   worn(score) -> { time, rate, N, M, R, rags: { from, many, R }, steps, P (Float32Array, 3 a thread a step), E (EACH a step), said }
//   bodied(c, t) -> { at, turn }      its bones (body.js's NAMES), where each is and how it is turned, by its channels c(name)
// The cloak is one sheet, M threads across by R down: open all down its front, folded over the crown of its head and joined there, held by a clasp at its throat, wide and trailing at its hem.
// The strips (body.js's RAGS) are three threads wide. All of it is moved by very small steps (XPBD, Macklin et al.): it hardly stretches, bends easily, lies on what is in it, on the ground and on
// itself, cloak on strip and strip on strip, and the air drags on it.
// (With from and to in the score, s, only that stretch of it: it stands, takes up what it is at then, and goes on.)
// score: { time, before: s it hangs before it begins, back: s, place: [[t, x, z, yaw]], wind: [[t, x, z, over]], gusts, hood: how long its hood's threads are, in lengths of what they lie on (1.02), parts: { channel: [[t, value, over]] } }, channels: OWN.
//   back: what comes before that time is worked out backwards from there: it falls down empty, and is shown the other way about. So it gathers itself up off the ground, filled from beneath,
//   the cloth before what is in it, and is just as it should hang by the time it stands. (Pushed up from under, a heap comes up in a knot.) It has to be still at that time.
import { acted, add, app, ease, mul, rx, ry, rz } from '../../motion/cloth.js';
import { keeper } from './keep.js';
import { AT, CLASP, EYE, FACE, FORE, HEART, NAMES, OF, RAGS, UPPER } from './body.js';
const TAU = 2 * Math.PI, mix = (a, b, t) => a + (b - a) * t, less = (a, b) => a.map((v, i) => v - b[i]), unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

// ── Its body ─────────────────────────────────────────────────────────────────
/** What it does with the body it has not got. up: 1 standing, 0 sunk in the ground; will: how firmly its hood and clasp are held; look, nod, tilt: its head; lean, sway, twist: its trunk;
 * lx ly lz, rx ry rz: its hands from their shoulders, out, up, ahead (m); lroll: how its palm is turned, 0 behind it, 1.57 to its own side, 3.1 up or ahead; lwrist, lcurl: how far its hand is let hang and
 * its fingers shut; grip: how firmly its hands have hold of the cloak's two edges (lgrip, rgrip: one hand alone); glow: its eyes, lidl, lidr (1: shut), slant (above 0: sorry, below: cross); heart: the light in its breast; breath, shiver. */
export const OWN = { up: 1, will: 1, look: 0, nod: 0.10, tilt: 0, lean: 0.05, sway: 0, twist: 0, lx: -0.10, ly: -0.42, lz: 0.25, rx: -0.09, ry: -0.44, rz: 0.24, lroll: 0.9, rroll: 0.9, lwrist: 0.55, rwrist: 0.5, lcurl: 0.42, rcurl: 0.5, glow: 1, lidl: 0.12, lidr: 0.12, slant: 0.25, heart: 1, breath: 1, shiver: 0, grip: 0, lgrip: 0, rgrip: 0 };
const SOON = { lidl: 60, lidr: 60, glow: 30, will: 40, heart: 20, grip: 14, lgrip: 14, rgrip: 14 }, ONE = [1, 0, 0, 0, 1, 0, 0, 0, 1], from = (a, b) => less(AT[OF[b]], AT[OF[a]]);
const [HIPS_CHEST, CHEST_NECK, NECK_HEAD] = [from('hips', 'chest'), from('chest', 'neck'), from('neck', 'head')];
export function bodied(c, t) {
    const breath = c('breath') * Math.sin(TAU * t / 4.1), shiver = c('shiver'), jit = (f, k) => 0.0035 * shiver * Math.sin(TAU * 0.45 * f * t + k), Y = ry(c('yaw')), at = [], turn = [], put = (name, p, m) => { at[OF[name]] = p; turn[OF[name]] = m; };
    const Bh = mul(Y, mul(rz(-0.45 * c('sway')), mul(rx(0.4 * c('lean')), ry(0.35 * c('twist'))))), Bc = mul(Y, mul(rz(-c('sway')), mul(rx(c('lean') - 0.012 * breath), ry(c('twist')))));
    const hips = [c('x'), AT[0][1] + 0.022 * breath + (c('up') - 1) * 1.95, c('z')], chest = add(hips, app(Bh, add(HIPS_CHEST, [jit(11, 0), 0, 0]))), neck = add(chest, app(Bc, add(CHEST_NECK, [jit(11, 1), 0.006 * breath, 0])));
    const N = mul(Bc, mul(ry(0.4 * c('look')), rx(0.35 * c('nod')))), H = mul(Bc, mul(ry(c('look')), mul(rx(c('nod') + 0.02 * breath + 0.3 * jit(13, 2)), rz(c('tilt'))))), head = add(neck, app(N, NECK_HEAD));
    put('hips', hips, Bh); put('chest', chest, Bc); put('neck', neck, N); put('head', head, H);
    for (const s of [1, -1]) {
        const k = s > 0 ? 'l' : 'r', K = s > 0 ? 'L' : 'R', up = Math.max(0, c(`${k}y`) + 0.1), sh = add(from('chest', `upper${K}`), [-0.02 * s * up, 0.10 * up + 0.008 * breath, 0.03 * Math.max(0, c(`${k}z`) - 0.3)]), to = [s * c(`${k}x`), c(`${k}y`) + 0.006 * Math.sin(TAU * t / 5.3 + 2 * s), c(`${k}z`)], d = Math.hypot(...to), D = Math.max(0.14, Math.min(UPPER + FORE - 0.012, d)), w = to.map((v) => v / (d || 1));
        // (Its elbow goes down, out and behind.)
        const pole = [0.62 * s, -0.55, -0.6], g = pole[0] * w[0] + pole[1] * w[1] + pole[2] * w[2], o = unit(pole.map((v, i) => v - g * w[i])), a = (UPPER ** 2 - FORE ** 2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, UPPER ** 2 - a * a)), el = sh.map((v, i) => v + w[i] * a + o[i] * h), hand = sh.map((v, i) => v + w[i] * D + jit(12, 3 + i) * 2), X = unit(cross(w, o));
        // (A bone's turn: down it is -y, and x is what it bends about.)
        const along = (p, q) => { const y = unit(less(p, q)), x = unit(X.map((v, i) => v - y[i] * (X[0] * y[0] + X[1] * y[1] + X[2] * y[2]))), z = cross(x, y); return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]; };
        const U = mul(Bc, along(sh, el)), F = mul(Bc, along(el, hand)), roll = c(`${k}roll`) * s, curl = c(`${k}curl`) + 0.05 * Math.sin(TAU * t / 3.7 + s), G = mul(F, mul(ry(roll), rx(c(`${k}wrist`) * 0.9 + 0.04 * Math.sin(TAU * t / 4.6 + s)))), Kn = mul(G, rx(1.35 * curl)), at3 = (p) => add(chest, app(Bc, p)), wrist = at3(hand);
        put(`upper${K}`, at3(sh), U); put(`fore${K}`, at3(el), mul(F, ry(0.55 * roll))); put(`hand${K}`, wrist, G); const kn = add(wrist, app(G, from(`hand${K}`, `knuckle${K}`))); put(`knuckle${K}`, kn, Kn); put(`tips${K}`, add(kn, app(Kn, from(`knuckle${K}`, `tips${K}`))), mul(Kn, rx(1.25 * curl))); put(`thumb${K}`, add(wrist, app(G, from(`hand${K}`, `thumb${K}`))), mul(G, mul(rz(-0.25 * s * curl), rx(0.8 * curl))));
    }
    return { at, turn };
}
/** Where a place on a bone, as it was made, is now. */
export const placed = (b, bone, p) => { const i = OF[bone]; return add(b.at[i], app(b.turn[i], less(p, AT[i]))); };
/** What is kept of each step: its bones, 16 numbers each down their columns, as a skinned mesh takes them; then these. */
export const TELLS = ['glow', 'lidl', 'lidr', 'slant', 'heart', 'breath'], EACH = 16 * NAMES.length + 8;
function told(out, o, b, c, t) { b.at.forEach((p, i) => { const m = b.turn[i], q = app(m, AT[i]); for (let k = 0; k < 3; k++) for (let r = 0; r < 3; r++) out[o + 16 * i + 4 * k + r] = m[3 * r + k]; for (let r = 0; r < 3; r++) out[o + 16 * i + 12 + r] = p[r] - q[r]; out[o + 16 * i + 15] = 1; }); TELLS.forEach((k, i) => { out[o + 16 * NAMES.length + i] = k === 'breath' ? c('breath') * Math.sin(TAU * t / 4.1) : c(k); }); }
/** What the cloth lies on: round bars, [a, b, radius at a, radius at b]. The last two, where legs would be and across its shoulder blades, only hold the cloak. (sleeve: how much further off its forearms it lies, where a gale draws it hard over them.) */
export const bars = (b, sleeve = 0) => { const on = (n) => b.at[OF[n]], mid = placed(b, 'head', add(FACE, [0, 0.012, -0.034])), low = placed(b, 'head', add(FACE, [0, -0.045, -0.012])); return [[mid, low, 0.094, 0.074], [on('neck'), on('chest'), 0.062, 0.105], /* (it is broader than it is deep) */ ...[1, -1].flatMap((s) => [[placed(b, 'chest', [0.055 * s, 1.30, -0.006]), placed(b, 'chest', [0.036 * s, 1.13, -0.006]), 0.104, 0.100], [placed(b, 'chest', [0.036 * s, 1.13, -0.006]), placed(b, 'hips', [0.034 * s, 0.74, 0]), 0.102, 0.100]]), ...['L', 'R'].flatMap((k) => { const tip = placed(b, `hand${k}`, add(AT[OF[`hand${k}`]], [0, -0.12, -0.012])); return [[on('neck'), on(`upper${k}`), 0.055, 0.060], [on('chest'), on(`upper${k}`), 0.09, 0.056], [on(`upper${k}`), on(`fore${k}`), 0.054, 0.040 + sleeve], [on(`fore${k}`), on(`hand${k}`), 0.038 + sleeve, 0.028 + sleeve], [on(`hand${k}`), tip, 0.030, 0.022]]; }), [on('hips'), add(on('hips'), app(b.turn[0], [0, -0.55, 0]).map((v, e) => (e === 1 ? v : 0.4 * v))), 0.12, 0.17], [placed(b, 'chest', [0.09, 1.34, -0.035]), placed(b, 'chest', [-0.09, 1.34, -0.035]), 0.092, 0.092]]; };

// ── Its cloth ────────────────────────────────────────────────────────────────
export const M = 120, HOOD = 0.46, LONG = 2.26, STEP = 0.021, R = Math.round(LONG / STEP) + 1, GRIP = Math.round((HOOD + 0.62) / STEP), RAG = 34, ROWS = Math.round(HOOD / STEP);
/** How wide the cloak is, so far down from the fold of its hood (m). */
export const broad = (s) => (s < HOOD ? mix(0.74, 0.66, ease((s - 0.2) / (HOOD - 0.2))) : 0.66 + 2.2 * (s - HOOD) ** 0.82);
const N1 = M * R, MANY = RAGS.length; export const ALL = N1 + 3 * MANY * RAG, WIDTHS = Float64Array.from({ length: R }, (_, j) => broad(j * STEP) / (M - 1)), rag = (q, i, k) => N1 + 3 * (q * RAG + k) + i;

/** How long each thread is from one row to the next, for i across: in its hood it is cut to the shape of it, for down the middle of its back that is a third less than at its edge, and what was over lay there in small pleats, one to every two rows. */
function cut(ease) {
    const D = new Float64Array(M * R).fill(STEP), on = (j, i) => hooded(j / ROWS, Math.abs(2 * i / (M - 1) - 1)), far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
    for (let i = 0; i < M; i++) for (let j = 0; j < ROWS; j++) D[j * M + i] = Math.max(0.6 * STEP, Math.min(STEP, ease * far(on(j, i), on(j + 1, i))));
    return D;
}
function edges(ease) {
    const D = cut(ease), down = (p, k) => { let l = 0; for (let q = 0; q < k; q++) l += D[p + q * M]; return l; }, a = [], b = [], rest = [], soft = [], put = (p, q, l, k) => { a.push(p); b.push(q); rest.push(l); soft.push(k); };
    for (let j = 0; j < R; j++) for (let i = 0; i < M; i++) { const p = j * M + i, w = WIDTHS[j];
        if (i + 1 < M) put(p, p + 1, w, 1); if (j + 1 < R) { put(p, p + M, D[p], 1); const d = Math.hypot(D[p], 0.5 * (w + WIDTHS[j + 1])); if (i + 1 < M) put(p, p + M + 1, d, 0.25); if (i > 0) put(p, p + M - 1, d, 0.25); }
        // (Along its length thick wool does not bend within a hand's breadth: softer, it lay in pleats of two rows wherever it was pressed together. Across, it falls in folds as it likes.)
        if (i + 4 < M && w < 0.012) put(p, p + 4, 4 * w, 0.03); else if (i + 2 < M) put(p, p + 2, 2 * w, 0.02); if (j + 2 < R) put(p, p + 2 * M, down(p, 2), 0.3); if (j + 5 < R) put(p, p + 5 * M, down(p, 5), 0.006); }
    // (Its hood, folded over its crown, is one with its other half there.)
    for (let i = 0; i < M / 2; i++) { put(i, M - 1 - i, 0.0015, 1); put(M + i, M + M - 1 - i, 1.7 * STEP, 0.15); }
    RAGS.forEach(({ long, wide }, q) => { const d = long / (RAG - 1), w = wide / 2, x = Math.hypot(d, w); for (let k = 0; k < RAG; k++) for (let i = 0; i < 3; i++) { const p = rag(q, i, k); if (i < 2) put(p, p + 1, w, 0.8); if (k + 1 < RAG) { put(p, p + 3, d, 1); if (i < 2) put(p, p + 4, x, 0.2); if (i) put(p, p + 2, x, 0.2); } if (k + 2 < RAG) put(p, p + 6, 2 * d, 0.03); if (i === 0) put(p, p + 2, 2 * w, 0.12); } });
    return { a: Int32Array.from(a), b: Int32Array.from(b), rest: Float64Array.from(rest), soft: Float64Array.from(soft), n: a.length };
}
function pull(X, I, J, L, S, n) { for (let k = 0; k < n; k++) { const i = 3 * I[k], j = 3 * J[k], a = X[j] - X[i], b = X[j + 1] - X[i + 1], c = X[j + 2] - X[i + 2], l = Math.sqrt(a * a + b * b + c * c) + 1e-12, g = 0.5 * S[k] * (l - L[k]) / l; X[i] += g * a; X[i + 1] += g * b; X[i + 2] += g * c; X[j] -= g * a; X[j + 1] -= g * b; X[j + 2] -= g * c; } }
/** How a sheet of threads faces, w across by h down, its first at o. */
function faces(X, N, o, w, h) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const p = o + j * w + i, l = 3 * (i ? p - 1 : p), r = 3 * (i + 1 < w ? p + 1 : p), u = 3 * (j ? p - w : p), d = 3 * (j + 1 < h ? p + w : p), a = X[r] - X[l], b = X[r + 1] - X[l + 1], c = X[r + 2] - X[l + 2], e = X[d] - X[u], f = X[d + 1] - X[u + 1], g = X[d + 2] - X[u + 2], x = b * g - c * f, y = c * e - a * g, z = a * f - b * e, n = Math.sqrt(x * x + y * y + z * z) + 1e-12; N[3 * p] = x / n; N[3 * p + 1] = y / n; N[3 * p + 2] = z / n; } }
/** On by one small step: its weight, the air on it (which pushes across it, and hardly along it). Linen is lighter than wool: the air has more of it. */
function go(X, V, Y, N, o, n, dt, wx, wz, t, gusty, light) {
    for (let i = o; i < n; i++) { const p = 3 * i, g = gusty * (0.6 * Math.sin(2.3 * X[p] + 1.7 * X[p + 2] - 5.1 * t) + 0.5 * Math.sin(5.1 * X[p + 1] + 3.3 * X[p] - 9.7 * t + 1.3)), a = wx * (1 + g) - V[p], b = 0.25 * gusty * g - V[p + 1], c = wz * (1 + g) - V[p + 2], across = a * N[p] + b * N[p + 1] + c * N[p + 2], k = Math.min(0.5, 3.0 * light * dt * (0.6 + Math.abs(across))) * across, d = 0.35 * light * light * dt;
        V[p] += k * N[p] + d * a; V[p + 1] += k * N[p + 1] + d * b - 9.81 * dt; V[p + 2] += k * N[p + 2] + d * c; for (let e = 0; e < 3; e++) { Y[p + e] = X[p + e]; X[p + e] += dt * V[p + e]; } }
}
/** Which threads are caught with something between them: drawn out far past their length. They go through it, back to where they belong. */
function caught(X, F) {
    for (let i = 0; i < F.length; i++) if (F[i]) F[i]--;
    for (let j = 0; j < R; j++) { const w = Math.max(0.011, WIDTHS[j]), far = (1.7 * w) ** 2, down = (1.6 * STEP) ** 2; for (let i = 0; i < M; i++) { const p = j * M + i, q = 3 * p; if (i + 1 < M) { const a = X[q + 3] - X[q], b = X[q + 4] - X[q + 1], c = X[q + 5] - X[q + 2]; const l = a * a + b * b + c * c; if (l > far) { /* (and those about it, or they hold it there) */ const g = l > 2 * far ? 7 : 0; for (let y = Math.max(0, j - g); y <= Math.min(R - 1, j + g); y++) for (let x = Math.max(0, i - g); x <= Math.min(M - 1, i + 1 + g); x++) F[y * M + x] = 6; } } if (j + 1 < R) { const r = q + 3 * M, a = X[r] - X[q], b = X[r + 1] - X[q + 1], c = X[r + 2] - X[q + 2]; if (a * a + b * b + c * c > down) { F[p] = 6; F[p + M] = 6; } } } }
    for (let q = 0; q < MANY; q++) { const far = (1.7 * RAGS[q].long / (RAG - 1)) ** 2; for (let k = 0; k + 1 < RAG; k++) { const p = 3 * rag(q, 1, k), a = X[p + 9] - X[p], b = X[p + 10] - X[p + 1], c = X[p + 11] - X[p + 2]; if (a * a + b * b + c * c > far) for (let y = k; y < RAG; y++) for (let i = 0; i < 3; i++) F[rag(q, i, y)] = 6; } }
}
/** Which threads could come to each bar within a sixtieth of a second: looked for once in that time, not at each small step. */
const SPOTS = [], MANY_AT = [];
function about(X, C, many) { for (let k = 0; k < many; k++) { const S = SPOTS[k] ??= new Int32Array(ALL), e = 8 * k, g = Math.max(C[e + 6], C[e + 7]) + 0.11, lo = [0, 1, 2].map((q) => Math.min(C[e + q], C[e + 3 + q]) - g), hi = [0, 1, 2].map((q) => Math.max(C[e + q], C[e + 3 + q]) + g), [lx, ly, lz] = lo, [hx, hy, hz] = hi; let m = 0; for (let i = 0; i < ALL; i++) { const p = 3 * i, x = X[p], y = X[p + 1], z = X[p + 2]; if (x > lx && x < hx && y > ly && y < hy && z > lz && z < hz) S[m++] = i; } MANY_AT[k] = m; } }
/** Out of what is in it, held a little by what it lies on, which carries it along (Q: the bar a step ago); `off`: how far it stays off that. */
function lies(X, Y, o, n, C, Q, many, F, off) {
    for (let k = 0; k < many; k++) { const e = 8 * k, ax = C[e], ay = C[e + 1], az = C[e + 2], bx = C[e + 3] - ax, by = C[e + 4] - ay, bz = C[e + 5] - az, ra = C[e + 6], rb = C[e + 7], l2 = bx * bx + by * by + bz * bz + 1e-12, top = Math.max(ra, rb) + 0.02, lx = Math.min(0, bx) + ax - top, hx = Math.max(0, bx) + ax + top, ly = Math.min(0, by) + ay - top, hy = Math.max(0, by) + ay + top, lz = Math.min(0, bz) + az - top, hz = Math.max(0, bz) + az + top, qx = Q[e] - ax, qy = Q[e + 1] - ay, qz = Q[e + 2] - az, sx = Q[e + 3] - C[e + 3], sy = Q[e + 4] - C[e + 4], sz = Q[e + 5] - C[e + 5];
        const S = SPOTS[k]; for (let h = 0; h < MANY_AT[k]; h++) { const i = S[h]; if (i < o || i >= n) continue; const p = 3 * i, x = X[p], y = X[p + 1], z = X[p + 2]; if (F[i] || x < lx || x > hx || y < ly || y > hy || z < lz || z > hz) continue; const u = Math.max(0, Math.min(1, ((x - ax) * bx + (y - ay) * by + (z - az) * bz) / l2)), a = x - ax - u * bx, b = y - ay - u * by, c = z - az - u * bz, r = ra + (rb - ra) * u + off, d = a * a + b * b + c * c; if (d >= r * r || d < 1e-10) continue;
            // (As far as the two came at one another, and a little more: what is deep in it comes out of it slowly, not flung.)
            const l = Math.sqrt(d), nx = a / l, ny = b / l, nz = c / l, came = (x - Y[p] + qx + u * (sx - qx)) * nx + (y - Y[p + 1] + qy + u * (sy - qy)) * ny + (z - Y[p + 2] + qz + u * (sz - qz)) * nz, out = Math.min(r - l, 0.0012 + Math.max(0, -came)), g = out / l; X[p] += g * a; X[p + 1] += g * b; X[p + 2] += g * c; const mx = X[p] - Y[p] + qx + u * (sx - qx), my = X[p + 1] - Y[p + 1] + qy + u * (sy - qy), mz = X[p + 2] - Y[p + 2] + qz + u * (sz - qz), m = mx * nx + my * ny + mz * nz, tx = mx - m * nx, ty = my - m * ny, tz = mz - m * nz, s = Math.sqrt(tx * tx + ty * ty + tz * tz) + 1e-12, f = Math.min(1, 0.45 * out / s); X[p] -= f * tx; X[p + 1] -= f * ty; X[p + 2] -= f * tz; } }
}
/** (A strip whose root is still in the ground is let through it.) */
function grounded(X, Y, o, n) { for (let i = o; i < n; i++) { const p = 3 * i; if (X[p + 1] < 0.007) { X[p + 1] = 0.007; X[p] = Y[p] + 0.35 * (X[p] - Y[p]); X[p + 2] = Y[p + 2] + 0.35 * (X[p + 2] - Y[p + 2]); } } }

// --- on itself: those near one another that are not neighbours in the sheet are kept apart ---
const THICK = 0.0125, NEAR = 0.027, CELLS = 1 << 15, SLIM = 0.006;
function pairs(X, n, I, J, L, head, next) {
    head.fill(-1); const c = 1 / NEAR; let m = 0; const hash = (x, y, z) => ((Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)) >>> 0) & (CELLS - 1);
    for (let i = 0; i < n; i++) { const x = Math.floor(X[3 * i] * c), y = Math.floor(X[3 * i + 1] * c), z = Math.floor(X[3 * i + 2] * c), cloak = i < N1, ri = Math.floor(i / M), ci = i - ri * M, wi = cloak ? WIDTHS[ri] : 0, qi = cloak ? -1 : Math.floor((i - N1) / (3 * RAG)), ki = cloak ? 9 : Math.floor((i - N1 - 3 * RAG * qi) / 3);
        for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) for (let j = head[hash(x + dx, y + dy, z + dz)]; j >= 0; j = next[j]) { const a = X[3 * j] - X[3 * i], b = X[3 * j + 1] - X[3 * i + 1], e = X[3 * j + 2] - X[3 * i + 2]; if (a * a + b * b + e * e > NEAR * NEAR || m >= I.length) continue;
            if (cloak && j < N1) { const rj = Math.floor(j / M), u = (j - rj * M - ci) * wi, v = (rj - ri) * STEP; if (Math.sqrt(u * u + v * v) < 2.2 * THICK || (ri < 3 && rj < 3)) continue; I[m] = i; J[m] = j; L[m++] = THICK; }
            else if (cloak || j < N1) continue; /* (Strip and cloak: keep.js.) */
            else { { const qj = Math.floor((j - N1) / (3 * RAG)), kj = Math.floor((j - N1 - 3 * RAG * qj) / 3); if ((qi === qj && Math.abs(ki - kj) < 3) || (ki < 5 && kj < 5)) continue; } I[m] = i; J[m] = j; L[m++] = SLIM; } }
        const h = hash(x, y, z); next[i] = head[h]; head[h] = i; }
    return m;
}
function apart(X, I, J, L, m, F) { for (let k = 0; k < m; k++) { if (F[I[k]] || F[J[k]]) continue; const i = 3 * I[k], j = 3 * J[k], a = X[j] - X[i], b = X[j + 1] - X[i + 1], c = X[j + 2] - X[i + 2], d = a * a + b * b + c * c; if (d >= L[k] * L[k] || d < 1e-12) continue; const l = Math.sqrt(d), g = 0.3 * (L[k] - l) / l; X[i] -= g * a; X[i + 1] -= g * b; X[i + 2] -= g * c; X[j] += g * a; X[j + 1] += g * b; X[j + 2] += g * c; } }
function speeds(X, V, Y, n, dt, keep) { let top = 0; for (let i = 0; i < 3 * n; i++) { let v = (X[i] - Y[i]) / dt; if (v > 14) v = 14; else if (v < -14) v = -14; V[i] = v * keep; if (v > top) top = v; } return top; }
/** Each thread goes a little as those beside it do: wool rubs on itself, so a fold swings and a thread does not tremble. */
function rubbed(V, W, k) {
    const g = k / 4; W.set(V);
    for (let j = 0; j < R; j++) for (let i = 0; i < M; i++) { const p = 3 * (j * M + i), l = i ? p - 3 : p, r = i + 1 < M ? p + 3 : p, u = j ? p - 3 * M : p, d = j + 1 < R ? p + 3 * M : p; for (let e = 0; e < 3; e++) V[p + e] += g * (W[l + e] + W[r + e] + W[u + e] + W[d + e] - 4 * W[p + e]); }
    for (let q = 0; q < MANY; q++) for (let y = 0; y < RAG; y++) for (let i = 0; i < 3; i++) { const p = 3 * rag(q, i, y), m = 3 * rag(q, 1, y), u = y ? p - 9 : p, d = y + 1 < RAG ? p + 9 : p; for (let e = 0; e < 3; e++) V[p + e] += g * (2 * W[m + e] + W[u + e] + W[d + e] - 4 * W[p + e]); }
}

// --- its hood, from the middle of its face, as its head is turned ---
const eased = (K) => (s) => { let i = 0; while (i < K.length - 2 && s > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], u = Math.max(0, Math.min(1, (s - a[0]) / (b[0] - a[0]))); return a.slice(1).map((v, e) => { const p = K[Math.max(0, i - 1)], q = K[Math.min(K.length - 1, i + 2)], h = b[0] - a[0], m0 = (b[e + 1] - p[e + 1]) / Math.max(1e-6, b[0] - p[0]) * h, m1 = (q[e + 1] - v) / Math.max(1e-6, q[0] - a[0]) * h; return v * (2 * u ** 3 - 3 * u * u + 1) + b[e + 1] * (3 * u * u - 2 * u ** 3) + m0 * (u ** 3 - 2 * u * u + u) + m1 * (u ** 3 - u * u); }); };
/** Where its edge goes, s of the way from its peak (0), which hangs out over its brow, to its clasp (1). */
const rim = eased([[0, 0, 0.158, 0.132], [0.124, 0.054, 0.140, 0.126], [0.30, 0.098, 0.074, 0.100], [0.51, 0.114, -0.022, 0.084], [0.735, 0.090, -0.122, 0.070], [1, 0.014, -0.216, 0.052]]);
/** Down the middle of its back, up and ahead; and how far out it goes at its sides. */
const spine = eased([[0, 0.086, -0.166, 0], [0.08, 0.066, -0.192, 0.062], [0.25, 0.012, -0.222, 0.112], [0.5, -0.078, -0.238, 0.134], [0.8, -0.182, -0.206, 0.136], [1, -0.240, -0.152, 0.128]]);
/** Where the rest of it would like to be: w 1 at its edge, 0 down the middle of its back. */
const hooded = (s, w) => { const [x, y, z] = rim(s), [yb, zb, out] = spine(s); return [w < 0.6 ? out * Math.sin(0.5 * Math.PI * w / 0.6) : mix(out, x, ease((w - 0.6) / 0.4)), mix(yb, y, w) + 0.046 * Math.sin(Math.PI * w) * (1 - s) ** 2, mix(zb, z, w ** 1.15)]; };
/** Its hood drawn toward that shape, less and less down to its neck. */
function hood(X, S, rows, g, H, h) { for (let j = 0; j < rows; j++) { const k = h * (1 - 0.95 * j / rows); for (let i = 0; i < M; i++) { const p = 3 * (j * M + i), a = S[p], b = S[p + 1], c = S[p + 2]; X[p] += k * (g[0] + H[0] * a + H[1] * b + H[2] * c - X[p]); X[p + 1] += k * (g[1] + H[3] * a + H[4] * b + H[5] * c - X[p + 1]); X[p + 2] += k * (g[2] + H[6] * a + H[7] * b + H[8] * c - X[p + 2]); } } }

export function worn(score) {
    const rate = 60, keep = 30, SUB = 10, dt = 1 / rate / SUB, n = ALL, act = acted(score, rate, OWN, SOON), { A, of, wide: w } = act, E = edges(score.hood ?? 1.02), I = new Int32Array(500000), J = new Int32Array(500000), L = new Float64Array(500000), head = new Int32Array(CELLS), next = new Int32Array(n), T0 = Math.max(score.back ?? 0, score.from ?? 0), before = score.before ?? 2;
    const at = (s, u) => { const i = Math.max(0, Math.min(act.n - 2, s)); return (k) => mix(A[i * w + of[k]], A[(i + 1) * w + of[k]], u); }, when = (t) => { const f = (t - act.from) * rate, i = Math.floor(f); return at(i, f - i); }, [S0, S1] = [score.from ?? 0, score.to ?? score.time].map((t) => Math.floor(t * keep)), steps = S1 - S0, P = new Float32Array(3 * n * steps), out = new Float32Array(EACH * steps), rushed = [0, 0], said = { worst: 0, when: 0, crowd: 0 };
    let X = new Float64Array(3 * n), V = new Float64Array(3 * n); const Y = new Float64Array(3 * n), N = new Float64Array(3 * n), was = new Float64Array(3 * n), free = new Int32Array(n);
    const shape = new Float64Array(3 * M * (ROWS + 1)), rims = Array.from({ length: ROWS + 1 }, (_, j) => rim(j / ROWS)); for (let j = 0; j <= ROWS; j++) for (let i = 0; i < M; i++) { const u = i / (M - 1), [a, b, c] = hooded(j / ROWS, Math.abs(2 * u - 1)); shape.set([u < 0.5 ? a : -a, b, c], 3 * (j * M + i)); }
    // (Nowhere is it asked to be inside what it lies on: as it stands, looking straight ahead.)
    const clear = (q, B) => { for (let k = 0; k < 4; k++) for (const [a, e, ra, rb] of B) { const v = less(e, a), l = v[0] ** 2 + v[1] ** 2 + v[2] ** 2 + 1e-12, u = Math.max(0, Math.min(1, ((q[0] - a[0]) * v[0] + (q[1] - a[1]) * v[1] + (q[2] - a[2]) * v[2]) / l)), o = q.map((x, i) => x - a[i] - u * v[i]), d = Math.hypot(...o) || 1, r = ra + (rb - ra) * u + 0.019; if (d < r) for (let i = 0; i < 3; i++) q[i] += o[i] * (r - d) / d; } return q; };
    { const b = bodied((k) => OWN[k] ?? 0, 0), B = bars(b), g = placed(b, 'head', FACE), H = b.turn[OF.head]; for (let p = 0; p < shape.length; p += 3) { const q = clear(add(g, app(H, [shape[p], shape[p + 1], shape[p + 2]])), B), o = less(q, g); for (let i = 0; i < 3; i++) shape[p + i] = H[i] * o[0] + H[3 + i] * o[1] + H[6 + i] * o[2]; } }
    // Laid round it to begin with, as it stands when nothing is asked of it: its hood as it is, then in a bell, open before it and out over its shoulders; its strips straight down. Then it takes up what it
    // begins in, and the cloth goes with it. (Laid straight on one that bends, or has a hand out, it would be through it.)
    const dressed = (c, u) => (k) => (k in OWN && k !== 'up' && k !== 'will' ? mix(OWN[k], c(k), u) : c(k)), first = bodied(dressed(when(T0), 0), T0), B0 = bars(first), face = placed(first, 'head', FACE), H0 = first.turn[OF.head], yaw = ry(when(T0)('yaw')), neck = first.at[OF.neck];
    for (let j = 0; j < R; j++) for (let i = 0; i < M; i++) { const s = j * STEP, p = 3 * (j * M + i); if (j <= ROWS - 3) { X.set(add(face, app(H0, [shape[p], shape[p + 1], shape[p + 2]])), p); continue; } const wide = broad(s), d = s - HOOD + 0.06, a = TAU * (i / (M - 1) - 0.5) * mix(0.965, 0.62, ease(d / 0.24)), out = Math.min(1, d / 0.17), r = 0.96 * wide / TAU, v = app(yaw, [-Math.max(mix(0.13, 0.30, out), r) * Math.sin(a), 0, -Math.max(mix(0.15, 0.20, out), r) * Math.cos(a)]); X.set(clear([neck[0] + v[0], Math.max(0.02, neck[1] - 0.01 - (d < 0.16 ? 0.35 * d : 0.056 + 0.97 * (d - 0.16))), neck[2] + v[2]], B0), p); }
    const roots = RAGS.map(({ bone, at: p, out: o, long, wide }) => { const side = unit(cross([0, 1, 0], o)); return [0, 1].flatMap((k) => [-1, 0, 1].map((i) => [bone, add(add(p, side.map((v) => 0.5 * i * wide * v)), [0.004 * o[0] * (1 + k), -k * long / (RAG - 1), 0.004 * o[2] * (1 + k)])])); }), lands = new Uint8Array(MANY);
    RAGS.forEach(({ long }, q) => { const q0 = roots[q].map(([bone, p]) => placed(first, bone, p)); for (let k = 0; k < RAG; k++) for (let i = 0; i < 3; i++) X.set([q0[i][0], Math.max(0.01, q0[i][1] - long * k / (RAG - 1)), q0[i][2]], 3 * rag(q, i, k)); });
    const many = bars(first).length, C = new Float64Array(8 * many), Q = new Float64Array(8 * many), lay = (b) => bars(b, score.sleeve).forEach(([a, e, ra, rb], k) => C.set([...a, ...e, ra, rb], 8 * k));

    const kept = keeper({ M, R, from: N1, many: MANY, RAG, wide: WIDTHS, step: STEP });
    /** Which threads have come to lie on top of its shoulders, and where on its chest that is. */
    let seams = []; const sewn = (X, b) => { const out = [], B = b.turn[OF.chest], at = b.at[OF.chest]; for (const s of [1, -1]) { const top = add(placed(b, 'chest', [0.165 * s, AT[OF.upperL][1], 0]), [0, 0.075, 0]); for (let i = 0; i < N1; i++) { const q = [X[3 * i], X[3 * i + 1], X[3 * i + 2]]; if (Math.hypot(q[0] - top[0], 0.6 * (q[1] - top[1]), q[2] - top[2]) > 0.035) continue; const o = less(q, at); out.push([i, [0, 1, 2].map((e) => AT[OF.chest][e] + B[e] * o[0] + B[3 + e] * o[1] + B[6 + e] * o[2]), 'chest', score.sewn ?? 0.02]); } }
        // (And in it a loop for each arm, over its elbow: where the arm goes the cloth goes.)
        for (const s of [1, -1]) { const bone = s > 0 ? 'upperL' : 'upperR', B = b.turn[OF[bone]], at = b.at[OF[bone]]; for (const [d, r] of [[0.12, 0.064], [0.24, 0.052]]) { const top = placed(b, bone, add(AT[OF[bone]], [r * s, -d, -0.012])); for (let i = 0; i < N1; i++) { const q = [X[3 * i], X[3 * i + 1], X[3 * i + 2]]; if (Math.hypot(...less(q, top)) > 0.055) continue; const o = less(q, at); out.push([i, [0, 1, 2].map((e) => AT[OF[bone]][e] + B[e] * o[0] + B[3 + e] * o[1] + B[6 + e] * o[2]), bone, Math.max(0.012, 0.2 * (score.sewn ?? 0))]); } } }
        return out; };

    // (It shivers in its cloak: the cloth is not told of it. Shaken so fast it leapt from one shape to another between two steps that are kept.)
    const calm = (c) => (k) => (k === 'shiver' ? 0 : c(k));
    /** From a time on, or back from it: `way` 1 or -1, or 0: it hangs as it is then. */
    const run = (from, way, long, seen) => {
        lay(way ? bodied(when(from), from) : first); let drawn = 0; const frames = Math.ceil(long * rate) + 1;
        for (let f = 0; f < frames; f++) {
            faces(X, N, 0, M, R); kept.look(X, N); if (seen && kept.out) said.out = (said.out ?? 0) + 1;
            const crowd = pairs(X, n, I, J, L, head, next); caught(X, free); about(X, C, many); said.crowd = Math.max(said.crowd, crowd);
            const s = f / rate * keep; if (seen) blend(Math.round((from + way * f / rate) * rate)); if (seen && s >= drawn - 1e-6) { const t = from + way * f / rate; seen(t, drawn); drawn++; }
            for (let q = 0; q < SUB; q++) {
                const ago = f / rate + (q + 1) * dt, t = from + way * ago, c = calm(way ? when(t) : dressed(when(t), ease((ago - 0.3 * long) / (0.4 * long)))), b = bodied(c, t); if (!way && !seams.length && ago > 0.28 * long) seams = sewn(X, b); Q.set(C); lay(b); if (!(q & 1)) { faces(X, N, 0, M, R); for (let g = 0; g < MANY; g++) faces(X, N, rag(g, 0, 0), 3, RAG); } if (q === 3 || q === 6) kept.look(X, N);
                go(X, V, Y, N, 0, N1, dt, c('wx'), c('wz'), t, score.gusts ?? 0.25, 1); go(X, V, Y, N, N1, n, dt, c('wx'), c('wz'), t, score.gusts ?? 0.25, 1.7);
                // Its hood's edge and its clasp, held to its head and its chest; its crown, a little.
                const will = Math.max(0, Math.min(1, c('will'))), g = placed(b, 'head', FACE), H = b.turn[OF.head], Bc = b.turn[OF.chest], clasped = [1, -1].map((s) => placed(b, 'chest', add(CLASP, [0.024 * s, 0, -0.004])));
                if (will > 0.01) { for (let j = 0; j <= ROWS + 1; j++) for (const s of [1, -1]) { const clasp = j > ROWS - 2, r = rims[Math.min(ROWS, j)], p = clasp ? add(clasped[s > 0 ? 0 : 1], app(Bc, [0, 0.021 * (ROWS - j), 0])) : add(g, app(H, [r[0] * s, r[1], r[2]])), h = will ** 2 * (clasp ? 0.35 : 0.05); for (let d = 0; d < 2; d++) { const i = 3 * (j * M + (s > 0 ? d : M - 1 - d)); for (let e = 0; e < 3; e++) X[i + e] += h * (p[e] - X[i + e]); } } }
                // (Its edges are laced together over its breast, a hand's breadth apart, till its hands take them: so it hangs shut, and stays on its shoulders when a hand comes out of it.)
                const holds = ['lgrip', 'rgrip'].map((k) => Math.max(0, Math.min(1, Math.max(c('grip'), c(k))))); [1, -1].forEach((s, k) => { const laced = 0.012 * will * (1 - holds[k]); if (laced > 0.0001) for (let j = ROWS + 3; j <= ROWS + 14; j++) { const to = placed(b, 'chest', [s * (0.030 + 0.0028 * (j - ROWS)), CLASP[1] - 0.96 * STEP * (j - ROWS), CLASP[2] + 0.030]); for (let d = 1; d < 5; d++) { const i = 3 * (j * M + (k ? M - 1 - d : d)); for (let e = 0; e < 3; e++) X[i + e] += laced * (to[e] - X[i + e]); } } });
                // (And where it lies on its shoulders it is sewn to be: it does not slide off them as it turns. `sewn` in a score: how firmly, in a gale.)
                if (will > 0.01) for (const [i, o, bone, much] of seams) { const to = placed(b, bone, o); for (let e = 0; e < 3; e++) X[3 * i + e] += much * (bone === 'chest' ? will : 1) * (to[e] - X[3 * i + e]); }
                // (Each hand has hold of its own edge of it, an arm's length down.)
                ['L', 'R'].forEach((K, k) => { const grip = 0.16 * will ** 2 * holds[k]; if (grip < 0.001) return; const hand = placed(b, `knuckle${K}`, add(AT[OF[`knuckle${K}`]], [0, -0.02, -0.02])); for (let j = GRIP - 2; j <= GRIP + 2; j++) for (let d = 0; d < 4; d++) { const i = 3 * (j * M + (k ? M - 1 - d : d)); for (let e = 0; e < 3; e++) X[i + e] += grip * (hand[e] - (e === 1 ? (j - GRIP) * STEP : 0) - X[i + e]); } });
                if (will > 0.01) hood(X, shape, ROWS - 3, g, H, 0.016 * will * will);
                roots.forEach((r, k) => { lands[k] = placed(b, r[1][0], r[1][1])[1] > 0.06 ? 1 : 0; }); pull(X, E.a, E.b, E.rest, E.soft, E.n); if (q & 1) apart(X, I, J, L, crowd, free); lies(X, Y, 0, N1, C, Q, many, free, 0.013); lies(X, Y, N1, n, C, Q, many - 2, free, 0.004); grounded(X, Y, 0, N1);
                roots.forEach((r, k) => { if (lands[k]) grounded(X, Y, rag(k, 0, 0), rag(k, 0, RAG)); r.forEach(([bone, p], i) => { const v = placed(b, bone, p), o = 3 * (rag(k, 0, 0) + i); X[o] = v[0]; X[o + 1] = v[1]; X[o + 2] = v[2]; }); });
                kept.hold(X, Y, N);
                const v = speeds(X, V, Y, n, dt, way ? 0.9982 : 0.985); rubbed(V, was, 0.3); if (seen && ago > 0.1 && v > rushed[0]) { rushed[0] = v; rushed[1] = t; }
            }
        }
    };
    // (What is kept of each step is what was seen about it, a fifteenth of a second long, as a film has it: a hem that beats faster than the steps come would leap from one to the next.)
    const weight = new Float32Array(steps), blend = (F) => { const r = rate / keep; for (let k = Math.max(0, Math.ceil((F - 2) / r) - S0); k <= Math.min(steps - 1, Math.floor((F + 2) / r) - S0); k++) { const w = 3 - Math.abs(F - r * (k + S0)), o = 3 * n * k; weight[k] += w; for (let i = 0; i < 3 * n; i++) P[o + i] += w * X[i]; } };
    const seen = (t) => {
        const k = Math.round(t * keep) - S0; if (k < 0 || k >= steps) return; const c = when(t); told(out, EACH * k, bodied(c, t), c, t);
        if (k % 15 === 0) { let sum = 0, m = 0; for (let k = 0; k < E.n; k++) if (E.soft[k] === 1 && E.rest[k] > 0.01) { const i = 3 * E.a[k], j = 3 * E.b[k]; sum += Math.abs(Math.hypot(X[i] - X[j], X[i + 1] - X[j + 1], X[i + 2] - X[j + 2]) / E.rest[k] - 1); m++; } if (sum / m > said.worst) { said.worst = sum / m; said.when = t; } }
    };
    run(T0, 0, before, null); V.fill(0);
    if (T0 > S0 / keep + 1e-6) { const X0 = X.slice(); run(T0, -1, T0 - S0 / keep, seen); X = X0; V.fill(0); free.fill(0); }
    if (S1 / keep > T0) run(T0, 1, S1 / keep - T0, seen);
    for (let k = 0; k < steps; k++) { const w = 1 / weight[k]; for (let i = 3 * n * k; i < 3 * n * (k + 1); i++) P[i] *= w; }
    return { time: score.time, rate: keep, N: n, M, R, rags: { from: N1, many: MANY, R: RAG }, steps, P, E: out, said: { ...said, rushed, seams: seams.length } };
}
export { EYE, FACE, HEART };
