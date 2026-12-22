// Brim, that catches water: as long as a hand, a hundred and thirty grams, and not a bone in it. It goes on one foot, a long soft sole with a thin hem all round it that ripples; the fore half of it can be lifted off
// the stone and stood up like a neck; at the root of its head is a collar, a skin on fourteen rays, laid back along it or opened into a flower that is a cup; it has two eyes on stalks that it can draw in,
// a wide soft mouth, two feelers at its lip; and on its back stand twenty-six clear fingers with a dark thread in each, where it keeps the light it has drunk.
// As made it lies straight along z on y = 0, its face to +z. What is called a bone here is a place that carries the skin about it.
import { V, clamp, drawn, keys, random, smooth } from '../../bodies/vec.js';
import { normalsOf } from '../../bodies/hide.js';
import { eyeballs, lidAxis, lids } from '../../bodies/eyes.js';
import { making } from '../../bodies/plain.js';

const mix = (a, b, t) => a + (b - a) * t, TAU = 2 * Math.PI;
// ── Its bones ────────────────────────────────────────────────────────────────
/** Its length: LINKS places from its tail's end to the root of its head, one every STEP, MID over its sole. The first SOLE of them are its foot, the rest its neck. */
export const LINKS = 22, STEP = 0.010, TAIL = -0.130, MID = 0.012, SOLE = 12, NAPE = TAIL + LINKS * STEP, EYE = { r: 0.0072, at: [0.0150, 0.0425, 0.0945], way: V.unit([0.42, 0.06, 0.90]) };
export const along = (i) => TAIL + (i + 0.5) * STEP;
const BONES = Array.from({ length: LINKS }, (_, i) => [i < SOLE ? `foot${i}` : `neck${i - SOLE}`, [0, MID, along(i)], i - 1]), link = LINKS - 1;
const add = (name, at, up) => { BONES.push([name, at, up]); return BONES.length - 1; };
export const HEAD = add('head', [0, MID, NAPE], link); add('lipup', [0, 0.0108, 0.101], HEAD); add('lipdown', [0, 0.0088, 0.099], HEAD);
/** An eye's stalk: from where it stands on its head, by its middle, to the ball. */
export const STALK = [[0.0085, 0.0205, 0.0900], [0.0105, 0.0290, 0.0892]];
/** A feeler: where its joints are. */
export const FEEL = [[0.0080, 0.0090, 0.1070], [0.0118, 0.0084, 0.1135], [0.0160, 0.0072, 0.1192], [0.0208, 0.0058, 0.1238], [0.0258, 0.0044, 0.1270]];
for (const [k, s] of [['+', 1], ['-', -1]]) {
    const at = ([x, y, z]) => [x * s, y, z], a = add(`stalk${k}0`, at(STALK[0]), HEAD), b = add(`stalk${k}1`, at(STALK[1]), a), c = add(`cup${k}`, at(EYE.at), b); add(`eye${k}`, at(EYE.at), c); add(`lid${k}`, at(EYE.at), c);
    let up = HEAD; for (let i = 0; i < 4; i++) up = add(`feeler${k}${i}`, at(FEEL[i]), up);
}
/** Its fingers: where each is rooted, which way it stands, how long, how thick; before its body, how high its back is there. */
const WIDE = keys([-0.130, 0.0004], [-0.122, 0.0040], [-0.108, 0.0082], [-0.080, 0.0158], [-0.045, 0.0222], [-0.005, 0.0232], [0.022, 0.0196], [0.042, 0.0142], [0.058, 0.0114], [0.070, 0.0106], [0.079, 0.0118], [0.086, 0.0146], [0.0925, 0.0158], [0.099, 0.0146], [0.105, 0.0119], [0.1095, 0.0092], [0.1125, 0.0072]);
const OVER = keys([-0.130, 0.0010], [-0.122, 0.0035], [-0.108, 0.0072], [-0.080, 0.0150], [-0.045, 0.0238], [-0.010, 0.0272], [0.020, 0.0258], [0.045, 0.0232], [0.066, 0.0218], [0.078, 0.0226], [0.086, 0.0256], [0.0925, 0.0268], [0.099, 0.0244], [0.105, 0.0200], [0.1095, 0.0162], [0.1125, 0.0136]);
const UNDER = keys([-0.130, 0], [0.026, 0], [0.046, 0.0016], [0.066, 0.0030], [0.078, 0.0024], [0.0925, 0.0014], [0.105, 0.0030], [0.1095, 0.0046], [0.1125, 0.0062]);
const HEM = keys([-0.130, 0.0016], [-0.122, 0.0080], [-0.105, 0.0135], [-0.075, 0.0185], [-0.030, 0.0215], [0.010, 0.0195], [0.036, 0.0140], [0.052, 0.0080], [0.064, 0.0030], [0.070, 0], [0.2, 0]);
/** How much of a section is a neck's, round all the way, and not a foot's. */
const ROUND = keys([-0.130, 0], [0.012, 0], [0.060, 1], [0.2, 1]);
const CORNER = (z, half) => { const w = WIDE(z), t = OVER(z), u = UNDER(z), e = HEM(z), k = ROUND(z), thin = 0.00045 + 0.0008 * Math.min(1, e / 0.012);
    const foot = [[0, t], [0.36 * w, 0.955 * t], [0.70 * w, 0.76 * t], [0.93 * w, 0.46 * t], [1.03 * w + 0.12 * e, 0.17 * t + thin], [w + 0.42 * e, 0.045 * t + 1.5 * thin], [w + 0.78 * e, 1.35 * thin], [w + e, 0.8 * thin], [w + e, 0.3 * thin], [w + 0.6 * e, 0], [0.75 * w, 0], [0.36 * w, 0], [0, 0]];
    const mid = 0.5 * (t + u), h = 0.5 * (t - u), neck = foot.map((_, i) => { const a = Math.PI * i / 12, s = Math.sin(a), c = Math.cos(a), q = 0.90; return [w * Math.sign(s) * Math.abs(s) ** q, mid + h * Math.sign(c) * Math.abs(c) ** q]; });
    // (Where its neck still has a hem, that stands out from low on its side.)
    const out = Math.min(1, e / 0.004); return foot.map(([x, y], i) => { const [a, b] = neck[i], on = i >= 5 && i <= 9 ? out : 0; return [mix(x, on ? a + on * e * [0.35, 0.72, 1, 1, 0.55][i - 5] : a, k),mix(y, on ? mix(b, u + 0.0035 + [0.0012, 0.0006, 0.0004, -0.0002, -0.0006][i - 5], 0.8) : b, k)]; }).map(([x, y]) => [x * half, y]); };
export const back = (z, turned) => { const w = WIDE(z), t = OVER(z); return [0.95 * w * Math.sin(turned), t * (0.10 + 0.88 * Math.cos(turned) ** 0.8), z]; };
/** Where on its body each finger stands: how far along, how far round from its back's middle (rad), and its own numbers. */
export const FINGERS = (() => { const r = random(61), l = [];
    for (const [round, from, to, n, long] of [[0.40, 0.012, -0.094, 7, 0.0300], [0.92, 0.004, -0.086, 6, 0.0235]]) for (let i = 0; i < n; i++) for (const s of [1, -1]) {
        const u = i / (n - 1), z = mix(from, to, u) + 0.0045 * (r() - 0.5) + (s > 0 ? 0.002 : -0.002), a = round + 0.10 * (r() - 0.5), size = (0.62 + 0.38 * Math.sin(Math.PI * (0.20 + 0.72 * (1 - u)))) * (0.88 + 0.26 * r()), at = back(z, a * s);
        l.push({ z, side: s, own: r(), at: [at[0] * 0.94, at[1] - 0.0022, z], way: V.unit([s * (0.35 + 0.75 * round), 1.05 - 0.45 * round, -0.62 - 0.35 * r()]), long: long * size, wide: 0.00355 * (0.80 + 0.25 * size) }); }
    return l; })();
export const JOINTS = 5;
FINGERS.forEach((f, i) => { let up = clamp(Math.round((f.z - TAIL) / STEP - 0.5), 0, link); for (let k = 0; k + 1 < JOINTS; k++) up = add(`finger${i}.${k}`, V.add(f.at, V.mul(f.way, f.long * k / (JOINTS - 1))), up); f.bone = up - JOINTS + 2; });
export const NAMES = BONES.map(([n]) => n), OF = Object.fromEntries(NAMES.map((n, i) => [n, i])), AT = BONES.map(([, p]) => p), UP = BONES.map(([, , u]) => u);
/** What of it is no fault: its fingers' roots, its eyes in their cups and under their lids. */
export const MEANT = { thin: /^(foot|neck|finger|feeler)/, seen: /^(eye|lid|cup)/, open: true };

/** Its collar: RAYS rays round the root of its head, the first over its nape's middle, each of SPAN joints. */
export const RAYS = 14, SPAN = 9, COLLAR = { z: 0.0705, wide: WIDE(0.0705) * 0.97, over: OVER(0.0705), under: UNDER(0.0705) };
export const RAY = Array.from({ length: RAYS }, (_, i) => { const a = TAU * i / RAYS, s = Math.sin(a), c = Math.cos(a); return { a, long: 0.0465 + 0.0050 * c - 0.0015 * Math.cos(2 * a), at: [COLLAR.wide * s, 0.5 * (COLLAR.over + COLLAR.under) + 0.5 * (COLLAR.over - COLLAR.under) * 0.97 * c, COLLAR.z], out: [s, c, 0] }; });

// ── Its flesh ────────────────────────────────────────────────────────────────
const cubic = (u) => [(1 - u) ** 3 / 6, (3 * u ** 3 - 6 * u * u + 4) / 6, (-3 * u ** 3 + 3 * u * u + 3 * u + 1) / 6, u ** 3 / 6];
/** What carries a place so far along: four links one after another (its head the last of them), so that it bends in one smooth curve. */
export const carried = (z) => { const c = (z - along(0)) / STEP, k = Math.floor(c), w = cubic(c - k), m = new Map(); for (let e = 0; e < 4; e++) { const b = clamp(k + e - 1, 0, HEAD); m.set(b, (m.get(b) ?? 0) + w[e]); } return [...m]; };
/** The four that hold it most. */
const four = (l) => { const m = new Map(); for (const [b, w] of l) if (w > 0) m.set(b, (m.get(b) ?? 0) + w); const s = [...m].sort((a, b) => b[1] - a[1]).slice(0, 4), t = s.reduce((q, [, w]) => q + w, 0); while (s.length < 4) s.push([0, 0]); return s.map(([b, w]) => [b, w / t]); };
const empty = () => ({ P: [], C: [], U: [], W: [], B: [], I: [] });
const put = (o, p, c, u, held) => { o.P.push(...p); o.C.push(...c); o.U.push(...u); for (const [b, w] of four(held)) { o.B.push(b); o.W.push(w); } return o.P.length / 3 - 1; };
/** A tube of rings, each `many` round, sewn from ring to ring; its last closed over. */
const sewn = (o, from, rings, many, flip = false) => { for (let i = 0; i + 1 < rings; i++) for (let j = 0; j < many; j++) { const a = from + i * many + j, b = from + i * many + (j + 1) % many, c = a + many, d = b + many; if (flip) o.I.push(a, c, b, b, c, d); else o.I.push(a, b, c, b, d, c); } };

/** Its trunk, from its tail's end to its lips and in over them. color: how far out on its hem; what it is (0); and, last, how far in its mouth. */
function trunk(o, fine) {
    const HALF = Math.round(38 * fine), many = 2 * HALF, Z = []; for (let z = TAIL; z < 0.1120;) { Z.push(z); z += (z < -0.115 ? 0.0010 : z > 0.076 ? 0.00085 : 0.0015) / fine; } Z.push(0.1125); const from = o.P.length / 3;
    const smile = (x, z) => 0.0021 * smooth(0.098, 0.1115, z) * (x / 0.0075) ** 2;
    const ring = (z, half, hold, inn = 0) => { for (let j = 0; j < many; j++) { const left = j <= HALF, f = (left ? j : many - j) / HALF * 12, [x, y] = half(f), s = left ? 1 : -1, e = HEM(z); put(o, [s * x, y + (inn ? smile(x, 0.112) : smile(x, z)), z], [e > 0.0002 ? clamp((x - WIDE(z)) / Math.max(e, 0.002)) : 0, 0, 0, inn], [z, f / 12], hold(f / 12, x)); } };
    // (Half round it, from the middle of its back to the middle of its sole, more places where its hem is.)
    const curve = (z) => { const P = drawn(CORNER(z, 1), 96), D = [0]; for (let i = 1; i <= 96; i++) D.push(D[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]) + 0.00012); return (f) => { const want = f / 12 * D[96]; let i = 0; while (i < 95 && D[i + 1] < want) i++; const u = (want - D[i]) / (D[i + 1] - D[i]); return [Math.max(0, mix(P[i][0], P[i + 1][0], u)), mix(P[i][1], P[i + 1][1], u)]; }; };
    // (Its lips: the upper half of them goes with one bone, the lower with the other, and at their corners with both.)
    const lips = (z, u) => { const much = 0.96 * smooth(0.0985, 0.1095, z), down = smooth(0.42, 0.58, u); return [...carried(z).map(([b, w]) => [b, w * (1 - much)]), [OF.lipup, much * (1 - down)], [OF.lipdown, much * down]]; };
    for (const z of Z) ring(z, curve(z), (u) => lips(z, u));
    // (Over their edge, and in to its throat.)
    const IN = [[0.1136, 0.0067, 0.0128, 0.0071], [0.1140, 0.0061, 0.0116, 0.0082], [0.1136, 0.0056, 0.01065, 0.0092], [0.1122, 0.0054, 0.0102, 0.0096], [0.1090, 0.0058, 0.0104, 0.0094], [0.1040, 0.0058, 0.0108, 0.0092], [0.0970, 0.0046, 0.0112, 0.0092], [0.0900, 0.0030, 0.0114, 0.0098]];
    IN.forEach(([z, w, t, u], i) => ring(z, (f) => { const a = Math.PI * f / 12; return [w * Math.sin(a) ** 0.9, 0.5 * (t + u) + 0.5 * (t - u) * Math.cos(a)]; }, (q) => lips(i < 4 ? 0.1125 : z, q), clamp((i + 0.4) / 4)));
    const rings = Z.length + IN.length; sewn(o, from, rings, many, true); const end = put(o, [0, 0.0106, 0.0880], [0, 0, 0, 1], [0.088, 0], [[HEAD, 1]]), last = from + (rings - 1) * many; for (let j = 0; j < many; j++) o.I.push(last + j, end, last + (j + 1) % many);
    const tip = put(o, [0, 0.0004, TAIL - 0.0006], [0, 0, 0, 0], [TAIL, 0], [[0, 1]]); for (let j = 0; j < many; j++) o.I.push(tip, from + j, from + (j + 1) % many);
}
/** A round thing along a line: at: its middle at each ring, r: how thick there, hold(i): what carries it. what: 1 a stalk, 2 a feeler, 3 a finger. */
function rod(o, at, r, hold, what, many, own, extra = (i) => i / (at.length - 1)) {
    const from = o.P.length / 3; let side = null; at.forEach((p, i) => { const d = V.unit(V.sub(at[Math.min(at.length - 1, i + 1)], at[Math.max(0, i - 1)])); side = side ? V.unit(V.sub(side, V.mul(d, V.dot(side, d)))) : V.unit(V.cross(Math.abs(d[1]) > 0.8 ? [0, 0, 1] : [0, 1, 0], d)); const up = V.cross(d, side);
        for (let j = 0; j < many; j++) { const a = TAU * j / many; put(o, V.add(p, V.add(V.mul(side, r[i] * Math.cos(a)), V.mul(up, r[i] * Math.sin(a)))), [extra(i), what, own, 0], [r[i], a], hold(i)); } });
    sewn(o, from, at.length, many); const end = put(o, V.add(at.at(-1), V.mul(V.unit(V.sub(at.at(-1), at.at(-2))), 0.3 * r.at(-1))), [1, what, own, 0], [0, 0], hold(at.length - 1)), last = from + (at.length - 1) * many; for (let j = 0; j < many; j++) o.I.push(last + j, last + (j + 1) % many, end);
}
/** How thick a finger is, u of its way out: drawn in where it stands, full past its middle, and brought to a small soft point. */
export const finger = (u) => (0.56 + 0.44 * smooth(0.0, 0.62, u)) * Math.sqrt(Math.max(0.0004, 1 - u ** 5)) * (1 - 0.20 * smooth(0.68, 1.0, u)) + 0.55 * smooth(0.10, 0, u);
function limbs(o, fine) {
    for (const s of [1, -1]) {
        const k = s > 0 ? '+' : '-', far = ([x, y, z]) => [x * s, y, z], e = far(EYE.at), w = far(EYE.way), behind = V.sub(e, V.mul(w, 0.78 * EYE.r));
        // Its stalk: out of its head, up, and round into the cup its eye lies in.
        const L = drawn([[STALK[0][0] - 0.0012, STALK[0][1] - 0.0045, STALK[0][2] + 0.0005], STALK[0], STALK[1], V.add(V.mix(STALK[1], behind.map((v, i) => (i ? v : v * s)), 0.62), [0, 0.0006, -0.0008])].map((p) => far(p)), 20), at = [], r = [], hold = [], put2 = (p, q, h) => { at.push(p); r.push(q); hold.push(h); };
        L.forEach((p, i) => { const u = i / 20; put2(p, 0.0036 + 0.0030 * smooth(0.42, 0.10, u) + 0.0006 * smooth(0.6, 1, u), [[HEAD, smooth(0.34, 0.14, u)], [OF[`stalk${k}0`], smooth(0.10, 0.36, u) * smooth(0.72, 0.40, u)], [OF[`stalk${k}1`], smooth(0.40, 0.72, u) * smooth(1.15, 0.70, u)], [OF[`cup${k}`], smooth(0.62, 1.05, u)]]); });
        const n0 = at.length, from = o.P.length / 3, many = Math.round(40 * fine); rod(o, at, r, (i) => hold[i], 1, many, s > 0 ? 0.2 : 0.7, (i) => 0.7 * i / n0); o.I.length -= 3 * many; /* (its end is not closed: the cup goes on from it) */
        // (The cup: rings about the ball, from its back to a rim before its middle, rounded over and in to the ball.)
        const side = V.unit(V.cross([0, 1, 0], w)), up = V.cross(w, side), last = from + (n0 - 1) * many, a0 = Array.from({ length: many }, (_, j) => { const p = o.P.slice(3 * (last + j), 3 * (last + j) + 3), d = V.sub(p, e); return Math.atan2(V.dot(d, up), V.dot(d, side)); }), base = o.P.length / 3, M = 14; let turn = a0[0], way = 0; for (let j = 1; j < many; j++) { let d = a0[j] - a0[j - 1]; d -= TAU * Math.round(d / TAU); way += Math.sign(d); }
        for (let i = 0; i <= M; i++) { const u = i / M, a = mix(152, 71, Math.min(1, u * 1.12)) * Math.PI / 180, R = EYE.r * (i <= M - 2 ? 1.13 + 0.09 * smooth(0.5, 0.95, u) : i === M - 1 ? 1.10 : 1.0); for (let j = 0; j < many; j++) { const g = turn + Math.sign(way) * TAU * j / many; put(o, V.add(e, V.mul(V.add(V.mul(w, Math.cos(a)), V.mul(V.add(V.mul(side, Math.cos(g)), V.mul(up, Math.sin(g))), Math.sin(a))), R)), [0.7 + 0.3 * u, 1, s > 0 ? 0.2 : 0.7, 0], [R * Math.sin(a), g], [[OF[`cup${k}`], 1]]); } }
        for (let j = 0; j < many; j++) { const a = last + j, b = last + (j + 1) % many, c = base + j, d = base + (j + 1) % many; o.I.push(a, b, c, b, d, c); } sewn(o, base, M + 1, many);
        // Its feeler.
        const F = drawn([[0.0062, 0.0094, 0.1030], ...FEEL].map(far), 26); rod(o, F, F.map((_, i) => 0.00165 * (1 - i / 26) ** 0.75 + 0.00042), (i) => { const f = clamp(i / 26 * 5 - 1, 0, 3.999), b = Math.floor(f), u = smooth(0.5, 1, f - b), n = (q) => OF[`feeler${k}${Math.min(3, q)}`]; return i / 26 * 5 < 1 ? [[HEAD, 1 - i / 26 * 5], [n(0), i / 26 * 5]] : [[n(b), 1 - u], [n(b + 1), u]]; }, 2, Math.round(10 * fine), s > 0 ? 0.3 : 0.8);
    }
    FINGERS.forEach((f, which) => { const n = Math.round(22 * fine), at = Array.from({ length: n + 1 }, (_, i) => V.add(f.at, V.mul(f.way, f.long * (1 - (1 - i / n) ** 1.25)))), u = (i) => 1 - (1 - i / n) ** 1.25;
        rod(o, at, at.map((_, i) => f.wide * finger(u(i))), (i) => { const q = u(i) * (JOINTS - 1), b = Math.min(JOINTS - 2, Math.floor(q)), g = smooth(0.35, 1, q - b); return u(i) < 0.10 ? [...carried(f.z).map(([b2, w]) => [b2, w * (1 - u(i) / 0.10)]), [f.bone, u(i) / 0.10]] : [[f.bone + b, 1 - g], [f.bone + Math.min(JOINTS - 2, b + 1), g]]; }, 3, Math.round(14 * fine), (which + 0.5) / 64, u); });
}
/** Its whole skin: { P, N, U, C, I, W, B }. C: how far out on its hem, or along the limb; what it is (0 trunk, 1 stalk, 2 feeler, 3 finger); a limb's own number; how far in its mouth. U: how far along it (m) and round it; of a limb, how thick and round. */
export function skinOf(cell = 0.0015) {
    const o = empty(), fine = clamp(0.0015 / cell, 0.5, 2); trunk(o, fine); limbs(o, fine); const P = Float32Array.from(o.P), I = Uint32Array.from(o.I); return { P, N: normalsOf(P, I), C: Float32Array.from(o.C), U: Float32Array.from(o.U), I, W: Float32Array.from(o.W), B: Uint32Array.from(o.B) };
}
export const make = making({ names: NAMES, at: AT, up: UP, skinOf, parts: () => [] });
/** Its eyes, and a lid over each. */
const E = [1, -1].map((s) => ({ at: [EYE.at[0] * s, EYE.at[1], EYE.at[2]], way: [EYE.way[0] * s, EYE.way[1], EYE.way[2]], r: EYE.r, k: s > 0 ? '+' : '-' }));
export const balls = () => eyeballs(E.map((e) => ({ ...e, bone: OF[`eye${e.k}`], much: 0.62 })), 40), covers = () => lids(E.map((e) => ({ ...e, bone: OF[`lid${e.k}`], reach: 0.50 })), 26), AXES = E.map((e) => lidAxis(e.way));
