// What the pangolin is covered in: some hundreds of plates of horn, laid as tiles are, in rows that run down it and round it, each half its width
// aside from the one before. No plate bends. Each is rooted in the skin at its front end and lies over the two behind it, and as the skin
// under it bends it is laid anew by where its root, its point and its two sides now are: so they slide over each other, open out over a bent back
// and shut up in a hollow one.
//   plates(skin) -> { count, sets: [{ from, count, P, N, U, C, I, W, B }...] (meshes, each vertex in its own plate's frame), holds, long, tilt, place, size }
//   layer(plates) -> lay(M, lift) -> [a list of matrices for each set]       M: its bones' matrices from rest; lift(i): how far plate i is raised (rad)
import { V, clamp, random, smooth } from '../../bodies/vec.js';
import { grid, normalsOf } from '../../bodies/hide.js';
import { mottle } from '../../bodies/noise.js';
import { AT, LEG, LINE, NAMES, lineAt } from './body.js';

/** The most plates one mesh carries (the engine takes 256 bones to a mesh). */
const MOST = 250, END = LINE[LINE.length - 1][0];
const along = (K) => (x) => { if (x >= K[0][0]) return K[0][1]; for (let i = 0; i + 1 < K.length; i++) if (x >= K[i + 1][0]) return K[i][1] + (K[i + 1][1] - K[i][1]) * (x - K[i][0]) / (K[i + 1][0] - K[i][0]); return K[K.length - 1][1]; };
const bumped = (x) => Math.exp(-x * x);
/** How far apart its rows are, across it, by z. */
const WIDE = along([[0.338, 0.0078], [0.318, 0.0095], [0.290, 0.0132], [0.250, 0.0190], [0.200, 0.0255], [0.120, 0.0340], [0.030, 0.0390], [-0.080, 0.0405], [-0.200, 0.0400], [-0.320, 0.0375], [-0.450, 0.0340], [-0.550, 0.0285], [-0.630, 0.0220]]);
/** How far round it they go from the middle of its back (degrees). */
const ROUND = along([[0.342, 16], [0.330, 34], [0.312, 58], [0.290, 82], [0.250, 104], [0.190, 112], [0.100, 116], [-0.100, 116], [-0.180, 110], [-0.230, 100], [-0.300, 90], [-0.630, 86]]);

export function plates(skin, { seed = 11 } = {}) {
    const { P, N, I, W, B } = skin, n = P.length / 3, rnd = random(seed), boneAt = (v) => NAMES[B[4 * v]]; let edge = 0; for (let t = 0; t < I.length; t += 300) edge += Math.hypot(P[3 * I[t]] - P[3 * I[t + 1]], P[3 * I[t] + 1] - P[3 * I[t + 1] + 1], P[3 * I[t] + 2] - P[3 * I[t + 1] + 2]); edge /= Math.ceil(I.length / 300);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < P.length; i++) { lo[i % 3] = Math.min(lo[i % 3], P[i] - 0.02); hi[i % 3] = Math.max(hi[i % 3], P[i] + 0.02); }
    const near = grid(2 * edge, [lo, hi], n); for (let v = 0; v < n; v++) near.put(v, P[3 * v], P[3 * v + 1], P[3 * v + 2]);
    /** The outermost skin from o along d, between a and b of the way out: { p, n, v }. */
    const cast = (o, d, a, b, ok = () => true) => {
        const hits = []; let best = -1e9; for (let s = a; s <= b; s += 1.5 * edge) { const q = V.add(o, V.mul(d, s)), many = near.near(q[0], q[1], q[2], 1.6 * edge); for (let k = 0; k < many; k++) { const v = near.found[k], r = [P[3 * v] - o[0], P[3 * v + 1] - o[1], P[3 * v + 2] - o[2]], h = V.dot(r, d); if (h < a || h > b || N[3 * v] * d[0] + N[3 * v + 1] * d[1] + N[3 * v + 2] * d[2] < 0.12 || !ok(boneAt(v))) continue; const off = V.dot(r, r) - h * h; if (off > (1.7 * edge) ** 2) continue; hits.push([v, h, off]); if (h > best) best = h; } }
        if (!hits.length) return null; let w = 0, h = 0, m = [0, 0, 0], v = -1, nearest = 1e9; for (const [q, s, off] of hits) { if (s < best - 2.5 * edge) continue; const g = Math.exp(-off / (edge * edge)); w += g; h += g * s; m = V.add(m, [g * N[3 * q], g * N[3 * q + 1], g * N[3 * q + 2]]); if (off < nearest) { nearest = off; v = q; } }
        return { p: V.add(o, V.mul(d, h / w)), n: V.unit(m), v };
    };
    const list = [];
    /** One plate: on(u, v) finds the skin u m on from its root and v m to its side. */
    const plate = (on, w, more = {}) => {
        const long = (more.long ?? 1.36) * w * (0.97 + 0.06 * rnd()), half = 0.5 * (more.wide ?? 1.10) * w, a = on(0, 0), b = on(long, 0), l = on(0.5 * long, -0.5 * w), r = on(0.5 * long, 0.5 * w), c = on(0.5 * long, 0); if (!a || !b || !l || !r || !c) return;
        list.push({ tilt: 0.135, ...more, a, b, l, r, c, long, half, w });
    };
    // Down its back, from between its eyes to the end of its tail; then under its tail; then the row that stands out along each edge of that.
    const trunk = (bone) => !/^leg\d\.[123]/.test(bone), round = (z, g) => { const past = Math.max(0, END - z), { c, h, w, up, t } = lineAt(z), low = 1 - 0.30 * smooth(-0.17, -0.30, z), k = past > 0 ? Math.max(0.15, 1 - (past / 0.030) ** 2 * 0.8) : 1, y = Math.cos(g) * h * (g > Math.PI / 2 ? low : 1) * k, x = Math.sin(g) * w * k; return { o: V.add(V.add(c, V.mul(t, past)), V.add(V.mul(up, y), [x, 0, 0])), d: V.unit(V.add(V.mul(up, Math.cos(g) / Math.max(h, 1e-4)), [Math.sin(g) / Math.max(w, 1e-4), 0, 0])), past }; };
    /** The angle at which the outline at z is `s` m round from its top. */
    const angle = (z, s) => { let g = 0, had = round(z, 0).o, sum = 0; const q = Math.abs(s); while (sum < q && g < Math.PI) { g += 0.02; const p = round(z, g).o; sum += V.len(V.sub(p, had)); had = p; } return Math.sign(s) * g; };
    const skinAt = (z, g) => { const { o, d, past } = round(z, g); const hit = cast(o, d, -0.020, 0.030, trunk); if (!hit && past <= 0) return cast(o, d, -0.045, 0.045, trunk); if (past > 0) { const e = cast(round(END + 0.012, g).o, d, -0.02, 0.03, trunk); return e && { p: o, n: d, v: e.v }; } return hit; };
    let row = 0; for (let z = 0.338; z > -0.622; row++) {
        const w = WIDE(z), most = ROUND(z) * Math.PI / 180, shift = row % 2 ? 0.5 : 0, long = 1.36 * w, reach = 1.36 + 0.95 * smooth(-0.24, -0.16, z) * smooth(0.23, 0.12, z), tilt = 0.135 * 1.36 / reach; // (They go far in under one another where its back is rolled up, and is twice as long: else its skin is seen between them. Not where its neck is hollow: there their points would go into it.)
        for (let k = -16; k <= 16; k++) { const s = (k + shift) * w, g0 = angle(z, s); if (Math.abs(g0) > most || Math.abs(s) > 17 * w) continue;
            plate((u, v) => { const q = z - u; return skinAt(q, angle(q, (s / w) * WIDE(q) + v)); }, w, { kind: z > 0.25 ? 'head' : z < -0.205 ? 'tail' : 'back', row, long: reach, tilt, deep: -0.0030 * smooth(0.6, 1.0, Math.abs(g0)) * smooth(0.08, 0.13, z) * smooth(0.24, 0.20, z) }); } // (Over its shoulders they lie on those of its arms.)
        z -= 0.455 * long; }
    row = 0; for (let z = -0.262; z > -0.605; row++) { const w = 0.92 * WIDE(z), shift = row % 2 ? 0.5 : 0; for (let k = -4; k <= 4; k++) { const s = (k + shift) * w, half = (q) => 0.94 * lineAt(q).w; if (Math.abs(s) > half(z) - 0.2 * w) continue; const under = (q, x) => { const f = round(q, Math.PI), g = Math.PI - Math.asin(clamp(x / (lineAt(q).w * 1.02), -1, 1)); return f && skinAt(q, g); }; plate((u, v) => under(z - u, s - v), w, { kind: 'under', row, tilt: 0.11 }); } z -= 0.455 * 1.36 * w; }
    for (const s of [1, -1]) for (let z = -0.218, k = 0; z > -0.618; k++) { const w = 0.98 * WIDE(z), g = s * 1.62, a = skinAt(z, g); if (a) { const way = V.unit(V.add(lineAt(z).t, [0.30 * s, 0, 0])), side = V.unit(V.cross(way, [0, 1, 0])); plate((u, v) => { const h = skinAt(Math.max(END + 0.004, z - u), g); return h && { ...h, p: V.add(V.add(a.p, V.mul(way, u)), V.add(V.mul(side, v * 0.45), [0, -0.9 * Math.abs(v), 0])) }; }, w, { kind: 'edge', row: k, tilt: 0.05, wide: 1.15, long: 1.42 }); } z -= 0.62 * w; }
    // Down the outer side of each leg, to its foot.
    for (const [l, end, s] of [[0, 'hind', 1], [2, 'hind', -1], [1, 'fore', 1], [3, 'fore', -1]]) {
        const hind = end === 'hind', J = (hind ? [[0.060, 0.176, -0.074], [0.076, 0.012, -0.052]] : [[0.050, 0.168, 0.160], [0.061, 0.022, 0.186]]).map(([x, y, z]) => [x * s, y, z]), E = hind ? V.mix(J[0], J[1], 0.5) : [LEG.fore[1][0] * s, LEG.fore[1][1], LEG.fore[1][2] + 0.004], one = V.len(V.sub(E, J[0])), high = one + V.len(V.sub(J[1], E)), ta = V.unit(V.sub(E, J[0])), tb = V.unit(V.sub(J[1], E)), ROUND_IT = 0.030;
        /** Its middle line u m down it: straight, or (an arm, which is bent as it stands) round its elbow; there, which way it goes, and what is out and what behind of it. */
        const line = (u) => { const k = clamp((u - one) / ROUND_IT / 2 + 0.5), t = V.unit(V.mix(ta, tb, k)), a = V.sub(E, V.mul(ta, ROUND_IT)), c = u < one - ROUND_IT ? V.add(J[0], V.mul(ta, u)) : u > one + ROUND_IT ? V.add(E, V.mul(tb, u - one)) : V.add(V.add(a, V.mul(ta, 2 * ROUND_IT * (k - k * k / 2))), V.mul(tb, ROUND_IT * k * k)), x = V.unit(V.sub([s, 0, 0], V.mul(t, s * t[0]))); return { c, x, y: V.cross(t, x) }; };
        const mine = (bone) => bone.startsWith(`leg${l}.`) || (/pelvis|chest|loin|back1/.test(bone)), on = (u, v, r) => { const g = v / r, { c, x, y } = line(u), d = V.add(V.mul(x, Math.cos(g)), V.mul(y, Math.sin(g))); return cast(c, d, 0, hind ? 0.125 : 0.070, mine); };
        const wide = along(hind ? [[0, 0.0280], [-0.07, 0.0235], [-0.13, 0.0175], [-0.17, 0.0150]] : [[0, 0.0200], [-0.04, 0.0155], [-0.09, 0.0135], [-0.16, 0.0120]]), thick = along(hind ? [[0, 0.060], [-0.07, 0.052], [-0.12, 0.034], [-0.17, 0.030]] : [[0, 0.040], [-0.06, 0.029], [-0.12, 0.020], [-0.16, 0.018]]);
        let row = 0, step = 0; for (let u = hind ? 0.012 : 0.018; u < high - (hind ? 0.012 : 0.010); row++) {
            // (Four rows and more lie over any place on it: as it bends, the skin before its knee and behind its elbow is drawn out to twice what it was, and behind its knee as it stretches. Two are the least that cover it.)
            const w = wide(-u), r = thick(-u), upper = 1 - smooth(hind ? 0.07 : 0.05, hind ? 0.12 : 0.09, u), close = 1 - 0.20 * upper, turned = (hind ? 1 : -1) * s, long = Math.max(1.05, Math.min(2.05, (high + 0.014 - u) / w)); step = 0.46 * w * (hind ? 1 : 1 - 0.32 * bumped((u - one) / 0.030)); for (let k = -12; k <= 12; k++) { const v0 = (k + (row % 2 ? 0.5 : 0)) * w * close; if (v0 * turned > (2.3 + 0.55 * upper) * r || v0 * turned < -(2.25 + (hind ? 0 : 0.65 * smooth(0.05, 0.08, u))) * r) continue; plate((a, b) => { const q = Math.min(u + a, high + 0.004); return on(q, v0 * thick(-q) / r + b, thick(-q)); }, w, { kind: 'leg', leg: l, row, tilt: (0.125 + 0.015 * upper) * (1 - 0.22 * (1 - upper)), root: 0.60, firm: 1 - smooth(0.020, 0.060, u), deep: 0.0010 * (1 - smooth(0.020, 0.040, u)) - 0.0012 * upper * smooth(0.030, 0.050, u), long, wide: 1.16 + 0.12 * upper }); } u += step; }
    }

    // ── Each laid where it lies at rest, and made to lie there: how it is arched, how thick, how its edge is worn.
    const count = list.length, holds = new Float32Array(count * 4 * 11), long = new Float32Array(count), tilt = new Float32Array(count), place = new Float32Array(3 * count), size = new Float32Array(count), sets = [], kinds = list.map((g) => g.kind);
    const whole = new Float32Array(holds.length); // (Of a leg's: the same four places all held as one, by what holds the plate as a whole.)
    // (On its trunk a plate goes with its trunk, and only a little with a leg under it.)
    const OFF = NAMES.map((b) => /^leg/.test(b)), LINED = ['rump', 'pelvis', 'loin', 'loin1', 'back', 'back1', 'chest', 'neck0', 'neck1'].map((n) => NAMES.indexOf(n)), hold = (v, leg) => {
        const h = new Map(), add = (b, w) => h.set(b, (h.get(b) ?? 0) + w); let freed = 0; for (let e = 0; e < 4; e++) { const b = B[4 * v + e], w = W[4 * v + e]; if (w <= 0) continue; if (!leg && OFF[b]) { add(b, 0.7 * w); freed += 0.3 * w; } else add(b, w); }
        if (freed > 0) { const z = P[3 * v + 2]; let k = 0; while (k < LINED.length - 2 && AT[LINED[k + 1]][2] < z) k++; const a = AT[LINED[k]][2], u = clamp((z - a) / (AT[LINED[k + 1]][2] - a)); add(LINED[k], freed * (1 - u)); add(LINED[k + 1], freed * u); } return h; };
    list.forEach((g, i) => { const leg = g.kind === 'leg', four = [g.a, g.b, g.l, g.r].map((q) => hold(q.v, leg)), put = (H, o, p, all) => { const h = [...all].sort((a, b) => b[1] - a[1]).slice(0, 4), sum = h.reduce((s, [, w]) => s + w, 0); H.set(p, o); h.forEach(([b, w], e) => { H[o + 3 + e] = b; H[o + 7 + e] = w / sum; }); };
        [g.a, g.b, g.l, g.r].forEach((q, k) => put(holds, 11 * (4 * i + k), q.p, four[k]));
        if (leg) { const all = new Map(); for (const h of four) for (const [b, w] of h) all.set(b, (all.get(b) ?? 0) + w); [g.a, g.b, g.l, g.r].forEach((q, k) => put(whole, 11 * (4 * i + k), q.p, all)); } long[i] = g.long; tilt[i] = g.tilt; place.set(g.a.p, 3 * i); size[i] = g.w; });
    const F = new Float32Array(16 * count); frames({ count, long, tilt }, resting(holds, count), () => 0, F, 0, count);
    for (let from = 0; from < count; from += MOST) { const to = Math.min(count, from + MOST), S = { P: [], N: [], U: [], C: [], I: [], W: [], B: [] };
        for (let i = from; i < to; i++) { const g = list[i], [tint, dust] = toned(g, rnd()), o = 16 * i, mine = (p) => { const d = V.sub(p, [F[o + 12], F[o + 13], F[o + 14]]); return [0, 4, 8].map((k) => d[0] * F[o + k] + d[1] * F[o + k + 1] + d[2] * F[o + k + 2]); };
            // (How far its two sides and its middle lie under it: that is how it is arched.)
            const l = mine(g.l.p), r = mine(g.r.p), c = mine(g.c.p), arch = clamp((c[1] - (l[1] + r[1]) / 2) / (0.25 * (l[0] - r[0]) ** 2 + 1e-9), 0.4, 0.62 / g.half); tile(S, g, i - from, arch, tint, dust, rnd); }
        sets.push({ from, count: to - from, P: new Float32Array(S.P), N: new Float32Array(S.N), U: new Float32Array(S.U), C: new Float32Array(S.C), I: new Uint32Array(S.I), W: new Float32Array(S.W), B: new Uint32Array(S.B) }); }
    // (F's middle row was raised by its tilt: its way square to the skin is that turned back.)
    const Q = resting(holds, count), bulge = new Float32Array(count), deep = Float32Array.from(list, (g) => g.deep ?? 0); for (let i = 0; i < count; i++) { const o = 16 * i, c = Math.cos(tilt[i]), s = Math.sin(tilt[i]); bulge[i] = bulged(Q, 12 * i, F[o + 4] * c + F[o + 8] * s, F[o + 5] * c + F[o + 9] * s, F[o + 6] * c + F[o + 10] * s);
        // (A leg's lies over a heel or a knee that is round along it too: it is held off by what would come through its middle at rest.)
        if (list[i].kind === 'leg') { const g = list[i], n = [0, 1, 2].map((e) => F[o + 4 + e] * c + F[o + 8 + e] * s), mid = V.dot(V.sub(g.c.p, V.mix(g.a.p, g.b.p, 0.5)), n); bulge[i] -= Math.max(0, mid - 0.4 * tilt[i] * long[i]); } }
    const legs = kinds.flatMap((k, i) => (k === 'leg' ? [i] : [])); return { count, sets, holds, whole, legs, firm: Float32Array.from(list, (g) => g.firm ?? 0), long, tilt, bulge, deep, place, size, kinds };
}

/** One plate's mesh in its own frame: x across it, y up off the skin, z from its root to its point. Its uv: how far along it, how far out to its side (-1..1). */
function tile(S, g, bone, arch, tint, dust, rnd) {
    const small = g.w < 0.017, X = small ? [-1, -0.72, 0, 0.72, 1] : [-1, -0.90, -0.62, -0.30, 0, 0.30, 0.62, 0.90, 1], Y = small ? [0, 0.35, 0.62, 0.82, 0.94, 1] : [0, 0.22, 0.42, 0.58, 0.72, 0.83, 0.91, 0.965, 1], a = rnd() * 9, wear = 0.05 * rnd() ** 2, blunt = g.kind === 'edge' ? 0.95 : 1.28 + 0.30 * rnd(), skew = 0.05 * (rnd() - 0.5), thick = 0.055 * g.w + 0.0003, h = g.half, L = g.long * (1 - wear);
    // (Its outline: narrow where it is rooted, widest past its middle, then drawn in to a blunt point, nicked here and there.)
    const root = g.root ?? 0.66, wide = (u) => { const v = u < 0.52 ? root + (1 - root) * Math.sin(Math.PI / 2 * u / 0.52) : Math.pow(Math.max(0, 1 - ((u - 0.52) / 0.48) ** (1.25 + 0.55 * blunt)), 1 / blunt); return v * (1 + 0.022 * Math.sin(23 * u + a) * smooth(0.4, 0.7, u)); };
    const at = (x, u, under) => { const w = Math.max(wide(u), 0.02), px = h * (x * w + skew * u), rim = Math.max(Math.abs(x), 0) ** 4, tip = smooth(0.80, 1, u), body = (1 - 0.82 * Math.max(rim, tip)) * smooth(-0.3, 0.45, u); const dome = 0.045 * h * (1 - x * x) * (1 - 0.6 * u); return [px, -arch * px * px + dome + (under ? -0.6 : 0.4) * thick * body - (under ? 0.0001 : 0), L * u]; };
    const start = S.P.length / 3; for (const under of [false, true]) { const from = S.P.length / 3, P = [], I = []; for (const u of Y) for (const x of X) P.push(...at(x, u, under)); for (let i = 0; i + 1 < Y.length; i++) for (let j = 0; j + 1 < X.length; j++) { const q = i * X.length + j, d = q + X.length; if (under) I.push(q, q + 1, d, q + 1, d + 1, d); else I.push(q, d, q + 1, q + 1, d, d + 1); }
        const Q = new Float32Array(P), M = normalsOf(Q, I); for (let i = 0; i < Y.length; i++) for (let j = 0; j < X.length; j++) { const q = i * X.length + j; let m = [M[3 * q], M[3 * q + 1], M[3 * q + 2]]; if ((m[1] < 0) !== under) m = V.mul(m, -1); if (j === 0 || j === X.length - 1 || i === Y.length - 1) m = V.unit(V.add(m, i === Y.length - 1 ? [0, 0, 0.9] : [Math.sign(X[j]) * 0.8, 0, 0.35 * Y[i]])); S.P.push(P[3 * q], P[3 * q + 1], P[3 * q + 2]); S.N.push(...m); S.U.push(Y[i], X[j]); S.C.push(...tint, dust); S.W.push(1, 0, 0, 0); S.B.push(bone, 0, 0, 0); } for (const q of I) S.I.push(from + q); }
    // (Its rim, from its upper face to its lower.)
    const n = X.length * Y.length, rim = [...Y.map((_, i) => i * X.length), ...X.slice(1).map((_, j) => (Y.length - 1) * X.length + j + 1), ...Y.slice(0, -1).reverse().map((_, i) => (Y.length - 1 - i) * X.length - 1)]; for (let k = 0; k + 1 < rim.length; k++) { const p = start + rim[k], q = start + rim[k + 1]; S.I.push(p, p + n, q, q, p + n, q + n); }
}

// ── Their laying ─────────────────────────────────────────────────────────────
/** Its four places on the skin for each plate, as they are at rest. */
const resting = (holds, count) => { const Q = new Float32Array(12 * count); for (let k = 0; k < 4 * count; k++) for (let e = 0; e < 3; e++) Q[3 * k + e] = holds[11 * k + e]; return Q; };
/** The same as its bones have carried them. */
function carried(holds, M, Q, n) {
    for (let k = 0; k < n; k++) { const o = 11 * k, x = holds[o], y = holds[o + 1], z = holds[o + 2]; let a = 0, b = 0, c = 0; for (let e = 0; e < 4; e++) { const w = holds[o + 7 + e]; if (w === 0) continue; const m = 16 * holds[o + 3 + e]; a += w * (M[m] * x + M[m + 4] * y + M[m + 8] * z + M[m + 12]); b += w * (M[m + 1] * x + M[m + 5] * y + M[m + 9] * z + M[m + 13]); c += w * (M[m + 2] * x + M[m + 6] * y + M[m + 10] * z + M[m + 14]); } Q[3 * k] = a; Q[3 * k + 1] = b; Q[3 * k + 2] = c; }
    return Q;
}
/** How far the skin beside a plate's middle stands out over the straight way from its root to its point. */
const bulged = (Q, q, nx, ny, nz) => 0.5 * ((Q[q + 6] + Q[q + 9] - Q[q] - Q[q + 3]) * nx + (Q[q + 7] + Q[q + 10] - Q[q + 1] - Q[q + 4]) * ny + (Q[q + 8] + Q[q + 11] - Q[q + 2] - Q[q + 5]) * nz);
/** Plates from..to laid by those places: from its root toward its point, square to the line between its sides, raised by its tilt and `lift`. */
// (Where the skin under it is rounder than it was at rest it is held off by that at its middle, by a third of it at its root, which stays under those before it: straight through that skin, from root to point, it would be under it. bulge: how round it was; deep: how far in the skin it is rooted.)
function frames({ long, tilt, bulge, deep }, Q, lift, F, from, to) {
    for (let i = from; i < to; i++) { const q = 12 * i, o = 16 * (i - from), more = lift(i);
        let tx = Q[q + 3] - Q[q], ty = Q[q + 4] - Q[q + 1], tz = Q[q + 5] - Q[q + 2], l = 1 / (Math.sqrt(tx * tx + ty * ty + tz * tz) || 1); tx *= l; ty *= l; tz *= l;
        let bx = Q[q + 6] - Q[q + 9], by = Q[q + 7] - Q[q + 10], bz = Q[q + 8] - Q[q + 11]; let d = bx * tx + by * ty + bz * tz; bx -= d * tx; by -= d * ty; bz -= d * tz; l = 1 / (Math.sqrt(bx * bx + by * by + bz * bz) || 1); bx *= l; by *= l; bz *= l;
        let nx = ty * bz - tz * by, ny = tz * bx - tx * bz, nz = tx * by - ty * bx; const stands = bulge ? Math.min(0.016, Math.max(0, bulged(Q, q, nx, ny, nz) - bulge[i])) : 0, off = bulge ? 0.35 * stands - deep[i] : 0, rise = tilt[i] + more + 1.3 * stands / long[i], ox = nx * off, oy = ny * off, oz = nz * off; const c = Math.cos(rise), s = Math.sin(rise), ux = tx * c + nx * s, uy = ty * c + ny * s, uz = tz * c + nz * s; nx = nx * c - tx * s; ny = ny * c - ty * s; nz = nz * c - tz * s;
        F[o] = bx; F[o + 1] = by; F[o + 2] = bz; F[o + 3] = 0; F[o + 4] = nx; F[o + 5] = ny; F[o + 6] = nz; F[o + 7] = 0; F[o + 8] = ux; F[o + 9] = uy; F[o + 10] = uz; F[o + 11] = 0; const e = 0.0006; F[o + 12] = Q[q] + nx * e + ox; F[o + 13] = Q[q + 1] + ny * e + oy; F[o + 14] = Q[q + 2] + nz * e + oz; F[o + 15] = 1; }
}
/** A leg's plates lie on its skin as it now is, root, point and sides. In a fold, where root and point are pressed together and no longer say which way it lies, it goes as what holds all of it does; and so do those over its hip and its shoulder, rooted in its trunk and lying on its leg (firm). */
function folded({ holds, whole, legs, long, firm }, M, Q, S) {
    const H = S.H ??= Float32Array.from({ length: 44 * legs.length }, (_, k) => whole[44 * legs[Math.floor(k / 44)] + k % 44]), G = S.G ??= new Float32Array(12 * legs.length); carried(H, M, G, 4 * legs.length);
    for (let j = 0; j < legs.length; j++) { const i = legs[j], q = 12 * i, g = 12 * j; let d = 0, l = 0, m = 0; for (let e = 0; e < 3; e++) { const a = Q[q + 3 + e] - Q[q + e], b = G[g + 3 + e] - G[g + e]; d += a * b; l += a * a; m += b * b; } l = Math.sqrt(l); m = Math.sqrt(m) || 1; // (How much of its length is left, the way the whole of it goes.)
        const k = Math.max(firm[i], 1 - smooth(0.45, 0.85, d / m / long[i])); if (k <= 0) continue; for (let e = 0; e < 3; e++) for (let c = 3; c < 12; c += 3) { const own = Q[q + c + e] - Q[q + e], all = G[g + c + e] - G[g + e]; Q[q + c + e] = Q[q + e] + own + (all - own) * k; } }
    // (And those round it press on it: which way each points, and which way its sides, is evened with the six nearest it. So a joint is turned over a few rows, and none is left on its edge.)
    // (What is evened is how each has been turned since it was at rest: 9 numbers, the three rows of that turn.)
    const n = legs.length, near = S.near ??= beside(holds, legs), rest = S.rest ??= ways(resting(holds, long.length), legs, new Float32Array(10 * n)), now = ways(Q, legs, S.now ??= new Float32Array(10 * n)); let A = S.A ??= new Float32Array(9 * n), B = S.B ??= new Float32Array(9 * n);
    for (let j = 0; j < n; j++) for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) A[9 * j + 3 * r + c] = now[10 * j + r] * rest[10 * j + c] + now[10 * j + 3 + r] * rest[10 * j + 3 + c] + now[10 * j + 6 + r] * rest[10 * j + 6 + c];
    for (let pass = 0; pass < 3; pass++) { for (let j = 0; j < n; j++) for (let e = 0; e < 9; e++) { let s = 0; for (let k = 0; k < 6; k++) s += A[9 * near[6 * j + k] + e]; B[9 * j + e] = 0.4 * A[9 * j + e] + 0.1 * s; } [A, B] = [B, A]; }
    for (let j = 0; j < n; j++) { const q = 12 * legs[j], o = 10 * j, u = 9 * j, L = long[legs[j]], h = now[o + 9], by3 = (r, c) => A[u + 3 * r] * rest[o + c] + A[u + 3 * r + 1] * rest[o + c + 1] + A[u + 3 * r + 2] * rest[o + c + 2]; let tx = by3(0, 0), ty = by3(1, 0), tz = by3(2, 0), bx = by3(0, 3), by = by3(1, 3), bz = by3(2, 3), l = 1 / (Math.hypot(tx, ty, tz) || 1); tx *= l; ty *= l; tz *= l; const d = bx * tx + by * ty + bz * tz; bx -= d * tx; by -= d * ty; bz -= d * tz; l = 1 / (Math.hypot(bx, by, bz) || 1); bx *= l; by *= l; bz *= l;
        const T = [tx, ty, tz], D = [bx, by, bz], N = [ty * bz - tz * by, tz * bx - tx * bz, tx * by - ty * bx]; for (let e = 0; e < 3; e++) { const p = Q[q + e]; Q[q + 3 + e] = p + L * T[e]; Q[q + 6 + e] = p + 0.5 * L * T[e] + h * N[e] + 0.01 * D[e]; Q[q + 9 + e] = p + 0.5 * L * T[e] + h * N[e] - 0.01 * D[e]; } }
}
/** Which way each of those plates points, which way its sides, which way is off the skin (all square to one another), and how far the skin beside its middle stands out over it: 10 numbers each. */
function ways(Q, legs, out) {
    for (let j = 0; j < legs.length; j++) { const q = 12 * legs[j], o = 10 * j; let l = 0, m = 0, d = 0; for (let e = 0; e < 3; e++) { const t = Q[q + 3 + e] - Q[q + e]; out[o + e] = t; l += t * t; } l = 1 / (Math.sqrt(l) || 1); for (let e = 0; e < 3; e++) { out[o + e] *= l; d += out[o + e] * (Q[q + 6 + e] - Q[q + 9 + e]); } for (let e = 0; e < 3; e++) { const b = Q[q + 6 + e] - Q[q + 9 + e] - d * out[o + e]; out[o + 3 + e] = b; m += b * b; } m = 1 / (Math.sqrt(m) || 1); for (let e = 0; e < 3; e++) out[o + 3 + e] *= m;
        const x = out[o + 1] * out[o + 5] - out[o + 2] * out[o + 4], y = out[o + 2] * out[o + 3] - out[o] * out[o + 5], z = out[o] * out[o + 4] - out[o + 1] * out[o + 3]; out[o + 6] = x; out[o + 7] = y; out[o + 8] = z; out[o + 9] = bulged(Q, q, x, y, z); }
    return out;
}
/** The six of those plates that are rooted nearest to each. */
function beside(holds, legs) { const at = legs.map((i) => holds.subarray(44 * i, 44 * i + 3)), out = new Int32Array(6 * legs.length); at.forEach((p, j) => at.map((q, k) => [k, Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2])]).filter(([k]) => k !== j).sort((a, b) => a[1] - b[1]).slice(0, 6).forEach(([k], e) => { out[6 * j + e] = k; })); return out; }
export function layer(it) { const Q = new Float32Array(12 * it.count), S = {}, out = it.sets.map((s) => new Float32Array(16 * s.count)); return (M, lift = () => 0) => { carried(it.holds, M, Q, 4 * it.count); folded(it, M, Q, S); it.sets.forEach((s, k) => frames(it, Q, lift, out[k], s.from, s.from + s.count)); return out; }; }

// ── Its colours ──────────────────────────────────────────────────────────────
const HORN = [0.150, 0.086, 0.040], DARK = [0.052, 0.034, 0.022], STRAW = [0.265, 0.165, 0.074], GREY = [0.105, 0.080, 0.058];
/** One plate's own colour, and how dusty it is: darker down its back, paler low on its sides and toward its tail's end, no two alike. */
function toned(g, r) {
    const [x, y, z] = g.a.p, wob = mottle(9 * x + 3, 9 * y, 7 * z), low = smooth(0.20, 0.09, y) * (g.kind === 'back' ? 1 : 0.7); let c = V.mix(DARK, HORN, clamp(0.46 + 0.50 * wob + 0.8 * (r - 0.5))); c = V.mix(c, STRAW, clamp(0.24 * low + 0.35 * smooth(-0.35, -0.62, z) + (r > 0.9 ? 0.35 : 0))); c = V.mix(c, GREY, g.kind === 'head' ? 0.35 : 0.15 * r);
    return [V.mul(c, 0.86 + 0.28 * ((r * 7.31) % 1)), clamp(0.15 + 0.55 * low + 0.2 * wob + (g.kind === 'leg' ? 0.25 : 0) + (g.kind === 'under' ? 0.3 : 0))];
}
