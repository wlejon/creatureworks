// The wraith's head: skin gone thin as vellum over a skull, its jaw tied up with a strip of linen, a long split down one side of it that somebody mended with thread. There is nothing in it but
// light, the light of its breast come up through its throat: that shines out through its pupils, its split, and wherever its skin has only a hollow behind it.
//   head() -> { skin, band, thread, lids }     each { P, N, U, C, I, W, B }, as creatures/wraith/body.js has its others
//     skin    uv: how far over the line of its mouth (m, x 20), how near its mouth is     colour: how thin, how deep in a hollow, how far from its split (m, 0.5 + 25 x), how open that is there
//     band    as linen has it         thread   uv: along it (m), round it
//     lids    uv: across (-1..1), from its margin (0) back (1)     colour: left (1) or right (0), upper (1) or lower (0), inner side (0) or outer (1), how near its rim     (viewer/shroud.bk lays them on the ball)
//   BALL      its left eye's ball: where, from the middle of its face, and how large
import { V, clamp, smooth } from '../../bodies/vec.js';
const { sin, cos, exp, abs, max, min, hypot, sqrt, PI } = Math, TAU = 2 * PI, bell = (d, w) => exp(-((d / w) ** 2));
export const BALL = [0.0315, 0.002, 0.0235, 0.0125];

// ── The skull and what is left on it ─────────────────────────────────────────
const join = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k / 4; }, cut = (a, b, k) => -join(-a, b, k);
const egg = (x, y, z, cx, cy, cz, a, b, c) => { x -= cx; y -= cy; z -= cz; const u = hypot(x / a, y / b, z / c), w = hypot(x / a / a, y / b / b, z / c / c); return u * (u - 1) / max(w, 1e-6); };
const bar = (x, y, z, ax, ay, az, bx, by, bz, r, s) => { const dx = bx - ax, dy = by - ay, dz = bz - az, t = clamp(((x - ax) * dx + (y - ay) * dy + (z - az) * dz) / (dx * dx + dy * dy + dz * dz)); return hypot(x - ax - dx * t, y - ay - dy * t, z - az - dz * t) - r - (s - r) * t; };
/** How far a place is outside its head (m), from the middle of its face. */
function shape(x, y, z) {
    // (No face is the same on both sides.)
    x += 0.0016 * sin(28 * y + 0.8) * smooth(0.0, 0.05, z); y += 0.0016 * sin(30 * x); const s = abs(x);
    let d = egg(x, y, z, 0, 0.036, -0.030, 0.069, 0.076, 0.082);
    d = join(d, egg(x, y, z, 0, -0.030, -0.006, 0.047, 0.062, 0.049), 0.02);
    d = join(d, bar(s, y, z, 0.009, 0.0185, 0.0450, 0.046, 0.0185, 0.0300, 0.0085, 0.0070), 0.010);
    d = join(d, bar(s, y, z, 0.034, -0.0215, 0.0350, 0.0510, -0.0160, 0.0100, 0.0088, 0.0060), 0.012); d = join(d, bar(s, y, z, 0.0510, -0.0160, 0.0100, 0.0560, -0.0060, -0.0300, 0.0060, 0.0045), 0.016);
    d = join(d, egg(x, y, z, 0, -0.054, 0.0170, 0.028, 0.024, 0.029), 0.010);
    d = join(d, bar(s, y, z, 0.007, -0.0960, 0.0300, 0.0500, -0.0700, -0.0180, 0.0125, 0.0090), 0.010); d = join(d, bar(s, y, z, 0.0500, -0.0700, -0.0180, 0.0590, -0.0140, -0.0280, 0.0090, 0.0060), 0.010);
    // Its hollows: under its cheekbones, at its temples, about its eyes, under its lip.
    d = cut(d, egg(s, y, z, 0.0500, -0.0480, 0.0260, 0.0170, 0.0230, 0.0220), 0.014);
    d = cut(d, egg(s, y, z, 0.0800, 0.0240, 0.0120, 0.0140, 0.0260, 0.0280), 0.016);
    d = cut(d, egg(s, y, z, 0.0320, 0.0020, 0.0430, 0.0205, 0.0165, 0.0230), 0.007);
    d = cut(d, egg(x, y, z, 0, -0.0790, 0.0540, 0.0180, 0.0060, 0.0110), 0.007);
    // Its nose, shrunk to its gristle.
    let n = bar(x, y, z, 0, 0.0100, 0.0470, 0, -0.0190, 0.0620, 0.0048, 0.0052); n = join(n, egg(x, y, z, 0, -0.0255, 0.0620, 0.0062, 0.0056, 0.0070), 0.005); n = join(n, egg(s, y, z, 0.0078, -0.0275, 0.0530, 0.0042, 0.0058, 0.0085), 0.005);
    d = join(d, n, 0.009); d = cut(d, egg(s, y, z, 0.0048, -0.0335, 0.0570, 0.0028, 0.0046, 0.0066), 0.0015);
    // (Its skin rises to the lids.)
    return join(d, hypot(s - BALL[0], y - BALL[1], z - BALL[2]) - BALL[3] + 0.0012, 0.0070);
}
const slope = (x, y, z, e = 0.0004) => V.unit([shape(x + e, y, z) - shape(x - e, y, z), shape(x, y + e, z) - shape(x, y - e, z), shape(x, y, z + e) - shape(x, y, z - e)]);
/** How thin it is there: only a hollow behind it. */
const thinned = (x, y, z) => { const s = abs(x); return clamp(max(0.95 * bell(hypot((s - 0.050) / 1.0, (y + 0.046) / 1.25), 0.0150) * smooth(-0.02, 0.02, z), 0.65 * bell(hypot(s - 0.066, y - 0.024), 0.018) * smooth(-0.02, 0.0, z), 0.9 * bell(hypot((s - 0.032) / 1.2, y - 0.002), 0.0145) * smooth(0, 0.02, z), bell(hypot(s - 0.0062, (y + 0.030) / 1.3), 0.0040) * smooth(0.03, 0.05, z), 0.5 * bell(hypot(s / 1.6, y + 0.079), 0.008) * smooth(0, 0.03, z))); };
/** The line of its mouth, and of its split: from over its brow, by its left eye, down its cheek. */
const mouth = (x) => -0.0595 - 7 * x * x + 0.0007 * sin(260 * x), split = (y) => 0.0325 - 0.155 * y - 0.64 * y * y + 0.0014 * sin(95 * y) + 0.0006 * sin(260 * y), apart = (y, z) => smooth(-0.092, -0.080, y) * smooth(0.100, 0.084, y) * clamp(1 - 1.4 * bell(y - 0.001, 0.0185)) * smooth(0.010, 0.017, abs(y + 0.021)) * smooth(-0.01, 0.01, z);
/** What is on its skin, larger than a shader draws: folds, the teeth behind its lips, the lips of its split. */
function folds(x, y, z) {
    const s = abs(x), f = smooth(-0.005, 0.02, z), m = y - mouth(x), w = bell(x, 0.021) * f, d = x - split(y), a = Math.atan2(y - BALL[1], s - BALL[0]), r = hypot(s - BALL[0], y - BALL[1]);
    let h = w * (-0.0030 * bell(m, 0.0011) + 0.0007 * bell(m - 0.0028, 0.0018) + 0.0008 * bell(m + 0.0030, 0.0020));
    h -= 0.0009 * abs(cos(PI * x / 0.0074)) ** 7 * bell(x, 0.024) * f * (bell(m - 0.0105, 0.0052) + 0.8 * bell(m + 0.0095, 0.0042)); for (let k = 0; k < 7; k++) h -= 0.00045 * bell(x - 0.0044 * (k - 3) - 0.0004 * sin(5 * k), 0.00055) * bell(abs(m) - 0.0045, 0.0035) * f;
    for (const [k, c] of [[0.0420, 1], [0.0515, 0.8], [0.0620, 0.6]]) h -= 0.0007 * c * bell(y - k - 0.0022 * sin(60 * x + 90 * k) + 2.2 * x * x, 0.0011) * bell(x, 0.036) * f;
    h -= 0.0010 * bell(s - 0.0052 - 0.05 * (y - 0.026), 0.0010) * bell(y - 0.027, 0.0080) * f;
    h -= 0.0011 * bell(s - 0.0155 - 0.36 * max(0, -0.026 - y), 0.0016) * bell(y + 0.046, 0.018) * f;
    h -= 0.0005 * max(0, cos(a * 13 + 0.6)) ** 4 * bell(a + 0.12, 0.38) * bell(r - 0.0225, 0.0055) * f;
    h -= 0.0008 * (bell(r - 0.0190, 0.0011) + 0.7 * bell(r - 0.0220, 0.0010)) * smooth(-0.3, -0.9, sin(a)) * f;
    const o = apart(y, z); return h + o * (0.0009 * bell(abs(d) - 0.0020, 0.0013) - 0.0022 * bell(d, 0.0010));
}

const none = () => ({ P: [], N: [], U: [], C: [], I: [], W: [], B: [] }), whole = (g) => ({ P: Float32Array.from(g.P), N: Float32Array.from(g.N), U: Float32Array.from(g.U), C: Float32Array.from(g.C), I: Uint32Array.from(g.I), W: Float32Array.from(g.W), B: Uint32Array.from(g.B) });
/** Each place's way, by the triangles about it. */
const faced = (g) => { const N = new Float32Array(g.P.length), { P, I } = g; for (let t = 0; t < I.length; t += 3) { const [a, b, c] = [3 * I[t], 3 * I[t + 1], 3 * I[t + 2]], ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]; for (const i of [a, b, c]) for (let e = 0; e < 3; e++) N[i + e] += n[e]; } for (let i = 0; i < N.length; i += 3) { const l = hypot(N[i], N[i + 1], N[i + 2]) || 1; N[i] /= l; N[i + 1] /= l; N[i + 2] /= l; } g.N = N; return g; };
const CORE = [0, -0.012, -0.012];
/** Out from the middle of its head that way: where its skin is. */
const outward = (d) => { let r = 0.17; for (let i = 0; i < 90; i++) { const v = shape(CORE[0] + r * d[0], CORE[1] + r * d[1], CORE[2] + r * d[2]); if (v < 5e-5) break; r -= 0.7 * v; if (r < 0.01) break; } return V.add(CORE, V.mul(d, r)); };
/** Where its skin is before a place of the picture of its face. */
const before = (x, y) => { let z = 0.12; for (let i = 0; i < 90; i++) { const v = shape(x, y, z); if (v < 5e-5) break; z -= 0.7 * v; } return [x, y, z]; };

/** FACE: the middle of its face as it stands; HEAD, NECK, CHEST: which bones those are. */
export function head(FACE, HEAD, NECK, CHEST) {
    const skin = none(), put = (g, p, uv, c, w = [1, 0], b = [HEAD, 0]) => { g.P.push(...V.add(FACE, p)); g.U.push(...uv); g.C.push(...c); g.W.push(...w, 0, 0); g.B.push(...b, 0, 0); };
    const grid = (g, base, n, m) => { for (let j = 0; j + 1 < m; j++) for (let i = 0; i + 1 < n; i++) { const k = base + j * n + i; g.I.push(k, k + 1, k + n, k + 1, k + n + 1, k + n); } };
    // (All of it is one skin: from under its jaw it goes on down as its throat, and is shut below, in its collar.)
    const n = 321, m = 225, upper = none(), round = (i) => { const u = 2 * i / (n - 1) - 1; return PI * (0.42 * u + 0.58 * u ** 5); }; for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
        const v = -0.85 + 1.85 * j / (m - 1), a = round(i), e = PI / 2 * (0.62 * v + 0.38 * v ** 3), q = outward([cos(e) * sin(a), sin(e), cos(e) * cos(a)]), f = slope(...q), p = V.add(q, V.mul(f, folds(...q))), o = V.add(q, V.mul(f, 0.011));
        put(upper, p, [20 * (p[1] - mouth(p[0])), bell(p[0], 0.019) * smooth(0, 0.02, p[2])], [thinned(...q), clamp(1 - shape(...o) / 0.011), clamp(0.5 + 25 * (p[0] - split(p[1]))), apart(p[1], p[2])]);
    }
    // Its throat: a windpipe and two cords, spreading above to where its jaw begins.
    { const r = 49, low = 1.400 - FACE[1], high = 1.548 - FACE[1]; for (let i = 0; i < n; i++) put(skin, [0, low, 0.002 - FACE[2] - 0.034], [-2, 0], [0, 0, 1, 0], [0, 1], [NECK, CHEST]); for (let j = 0; j < r - 1; j++) for (let i = 0; i < n; i++) {
        const h = low + (high - low) * j / (r - 1), k = j / (r - 1), a = round(i), top = V.sub(upper.P.slice(3 * i, 3 * i + 3), FACE), near = smooth(0.60, 1, k), C = upper.C.slice(4 * i, 4 * i + 4), turn = 0.62 + 0.55 * k, pipe = bell(a, 0.26), cord = bell(abs(a) - turn, 0.17), hollow = bell(abs(a) - 0.40 - 0.2 * k, 0.24), R = 0.0385 + 0.0045 * pipe * (1 + 0.16 * sin(h * 900)) + 0.0050 * cord - 0.0035 * hollow + 0.004 * bell(k - 0.62, 0.10) * pipe, y = FACE[1] + h, w = smooth(1.44, 1.53, y), low2 = smooth(1.43, 1.385, y);
        put(skin, V.mix([R * 0.98 * sin(a), h, R * 1.02 * cos(a) - FACE[2] - 0.004 + 0.016 * w - 0.030 * smooth(1.450, 1.400, y)], top, near), [-2, 0], V.mix([clamp(0.35 + 0.65 * hollow - 0.35 * cord) * smooth(-0.2, 0.4, cos(a)), clamp(0.25 + 0.7 * hollow), 1, 0], C, near), [1 - max(w, low2), max(w, low2)], [NECK, w >= low2 ? HEAD : CHEST]); }
      for (const k of ['P', 'U', 'C', 'W', 'B']) for (const v of upper[k]) skin[k].push(v); grid(skin, 0, n, r + m); }
    // The strip that ties its jaw up: under its chin, before its ears, over its crown; twice round.
    const band = none(); for (const [tilt, half, off, chance, from] of [[-0.10, 0.0125, 0.0016, 0.31, 0.4], [0.00, 0.0100, 0.0036, 0.74, 2.9]]) {
        const base = band.P.length / 3, k = 150, across = 5, up = [0, cos(tilt), -sin(tilt)], side = [0, sin(tilt), cos(tilt)]; let long = 0, was = null; const rows = [];
        for (let i = 0; i <= k; i++) { const a = from + (TAU + 0.35) * i / k, d = V.add([sin(a), 0, 0], V.mul(up, cos(a))), q = []; for (let j = 0; j < across; j++) { const x = 2 * j / (across - 1) - 1, p = outward(V.unit(V.add(d, V.mul(side, 0.20 + (x * half * (1 + 0.14 * sin(5 * a + 9 * chance)) + 0.003 * sin(3 * a + 7 * chance)) / 0.085)))), f = slope(...p, 0.003); q.push(V.add(p, V.mul(f, off + 0.0012 * x * x * (1 + sin(4 * a + 3 * x + 20 * chance)) + 0.0007 * sin(13 * a + 5 * x)))); } if (was) long += V.len(V.sub(q[2], was)); was = q[2]; rows.push([long, q]); }
        rows.forEach(([l, q], i) => q.forEach((p, j) => { put(band, p, [l, 2 * j / (across - 1) - 1], [chance, min(1, 4 * min(l, long - l)), 10 * half, 0]); if (i < k && j + 1 < across) { const o = base + i * across + j; band.I.push(o, o + across, o + 1, o + 1, o + across, o + across + 1); } }));
    }
    // The thread its split was mended with: each stitch over it, down into the skin on either side.
    const thread = none(); let count = 0; for (let y = 0.090; y > -0.084; y -= 0.0092) {
        count++; if (abs(y - 0.003) < 0.0235) continue; const x = split(y), lean = 0.0016 * sin(7 * count), wide = 0.0048 + 0.0010 * sin(3 * count), base = thread.P.length / 3, S = 10, R = 7, line = []; for (let i = 0; i <= S; i++) { const u = 2 * i / S - 1, p = before(x + wide * u, y + lean * u), f = slope(...p, 0.001); line.push(V.add(p, V.mul(f, 0.0017 * (1 - u ** 4) - 0.0009))); }
        line.forEach((p, i) => { const way = V.unit(V.sub(line[min(S, i + 1)], line[max(0, i - 1)])), b = V.unit(V.cross(way, [0, 0, 1])), c = V.cross(b, way); for (let j = 0; j <= R; j++) { const a = TAU * j / R; put(thread, V.add(p, V.mul(V.add(V.mul(b, cos(a)), V.mul(c, sin(a))), 0.00062)), [wide * 2 * i / S, a], [0, 0, 0, 1]); if (i < S && j < R) { const o = base + i * (R + 1) + j; thread.I.push(o, o + 1, o + R + 1, o + 1, o + R + 2, o + R + 1); } } });
    }
    // Its lids. (Where they are on the ball is worked out as they are drawn; here they lie shut.)
    const lids = none(); { const A = 57, T = [[0.10, 0, 0], [0, 0, 0.6], [0, 0.5, 1], [0, 1, 0.6], ...Array.from({ length: 24 }, (_, i) => [((i + 1) / 24) ** 1.2, 1, 0])]; for (const left of [1, 0]) for (const upper of [1, 0]) { const base = lids.P.length / 3, s = left ? 1 : -1; for (const [t, out, rim] of T) for (let i = 0; i < A; i++) { const x = 2 * i / (A - 1) - 1, a = 1.75 * x, f = -0.2 + (upper ? 1 : -1) * 1.7 * t, d = [sin(a), cos(a) * sin(f), cos(a) * cos(f)]; put(lids, V.add([BALL[0] * s, BALL[1], BALL[2]], V.mul(d, BALL[3] + 0.0011 * out)), [x, t], [left, upper, out, rim]); }
        for (let j = 0; j + 1 < T.length; j++) for (let i = 0; i + 1 < A; i++) { const k = base + j * A + i; lids.I.push(...(upper ? [k, k + 1, k + A, k + 1, k + A + 1, k + A] : [k, k + A, k + 1, k + 1, k + A, k + A + 1])); } } }
    return { skin: whole(faced(skin)), band: whole(faced(band)), thread: whole(faced(thread)), lids: whole(faced(lids)) };
}
