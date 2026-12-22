// A day octopus (Octopus cyanea), life size, stood on end as it is made: its mouth at the middle of the world, eight arms straight out from it along the ground, its head over them
// and its mantle over that, all of it one skin. It has no bone in it: what is called a bone here is a place that carries the skin about it, close enough together that what they carry bends anywhere.
//   Its skin is laid out, not melted together: every place of it is on its trunk (how far up), on an arm (how far along, how far round) or in the web between two (how far across from one to the other),
//   so that the card can lay each again from where the arms are (look.js): no fold, no pinch, and the web is always between its two arms.
import { V, clamp, drawn, keys, random, smooth } from '../../bodies/vec.js';
import { normalsOf } from '../../bodies/hide.js';
import { eyeballs } from '../../bodies/eyes.js';
import { heldBy, making } from '../../bodies/plain.js';

export const ARMS = 8, LINKS = 26, LONG = 0.47, ROOT = 0.026;
const TAU = 2 * Math.PI, LESS = 0.955, first = LONG * (1 - LESS) / (1 - LESS ** LINKS);
/** How long each link of an arm is, shorter toward its end; how far along it each begins. */
export const LINK = Array.from({ length: LINKS }, (_, k) => first * LESS ** k), ALONG = LINK.reduce((l, v) => [...l, l.at(-1) + v], [0]);
/** How thick an arm is (half) s along it. */
export const thick = (s) => 0.0132 * Math.max(0, 1 - s / LONG) ** 0.86 + 0.0007;
/** Which way each arm goes out: 0 and 7 foremost, 0..3 its left. */
export const way = (i) => (i + 0.5) * TAU / ARMS, outward = (i) => [Math.sin(way(i)), 0, Math.cos(way(i))], aside = (i) => [Math.cos(way(i)), 0, -Math.sin(way(i))];
export const EYE = { at: [0.0282, 0.0600, 0.0060], r: 0.0110, way: V.unit([0.96, 0.16, 0.22]) };
/** How far its lids are open, half: along and up. */
export const LIDS = [0.0086, 0.0080];

// ── Its bones ────────────────────────────────────────────────────────────────
/** Up its trunk: what bends, one over another. */
export const TRUNK = [['crown', 0.008], ['head', 0.044], ['nape', 0.074], ['mantle0', 0.098], ['mantle1', 0.124], ['mantle2', 0.149], ['mantle3', 0.173], ['mantle4', 0.196]];
const BONES = [...TRUNK.map(([n, y], i) => [n, [0, y, 0], i - 1]), ['siphon', [0.004, 0.0830, -0.0240], 2], ['siphontip', [0.004, 0.0670, -0.0390], 8], ['eyeL', EYE.at, 1], ['eyeR', [-EYE.at[0], EYE.at[1], EYE.at[2]], 1]];
export const LIMB = BONES.length;
for (let i = 0; i < ARMS; i++) for (let k = 0; k < LINKS; k++) BONES.push([`limb${'abcdefgh'[i]}${k}`, V.mul(outward(i), ROOT + ALONG[k]), k ? LIMB + i * LINKS + k - 1 : 0]);
export const NAMES = BONES.map(([n]) => n), OF = Object.fromEntries(NAMES.map((n, i) => [n, i])), AT = BONES.map(([, p]) => p), UP = BONES.map(([, , u]) => u), held = heldBy(AT.length);
/** The bone of link k of arm i. */
export const link = (i, k) => LIMB + i * LINKS + clamp(k, 0, LINKS - 1);

// What carries a place: four of a row of bones one after another, by how far along the row it is (from the middle of one to the middle of the next), so that it goes in one smooth curve through them.
const cubic = (u) => [(1 - u) ** 3 / 6, (3 * u ** 3 - 6 * u * u + 4) / 6, (-3 * u ** 3 + 3 * u * u + 3 * u + 1) / 6, u ** 3 / 6];
export const upTrunk = (y) => { const n = TRUNK.length; let i = 0; while (i < n - 2 && y > TRUNK[i + 1][1]) i++; return i + (y - TRUNK[i][1]) / (TRUNK[i + 1][1] - TRUNK[i][1]); }, alongArm = (s) => { let k = 0; while (k < LINKS - 1 && s > ALONG[k + 1]) k++; return k + (s - ALONG[k]) / LINK[k]; };
/** Of kind 0 (its trunk), 1 (an arm), 2 (one bone, whole), 3 (its siphon): [bone, how much] four times. */
export function carried(kind, which, q) {
    if (kind === 2) return [[which, 1]]; const c = q - 0.5, k = Math.floor(c), w = cubic(c - k), bone = kind === 0 ? (j) => clamp(j, 0, TRUNK.length - 1) : kind === 3 ? (j) => (j < 0 ? 2 : 8 + Math.min(j, 1)) : (j) => (j < 0 ? 0 : link(which, j)); return w.map((g, e) => [bone(k + e - 1), g]);
}

// ── Its trunk: how wide it is, up it and round it ────────────────────────────
const WIDE = keys([0.030, 0.0300], [0.044, 0.0316], [0.060, 0.0318], [0.074, 0.0300], [0.084, 0.0296], [0.096, 0.0350], [0.115, 0.0405], [0.140, 0.0465], [0.162, 0.0450], [0.184, 0.0350], [0.200, 0.0215], [0.2100, 0.0110], [0.2145, 0.0030], [0.2150, 0]);
/** Round it, a from ahead to its left: where its mantle is free of its neck (all but over its back). */
const free = (a) => smooth(0.15, -0.55, Math.cos(a));
const soft = (a, b, k) => { const h = clamp(0.5 + 0.5 * (b - a) / k); return b + (a - b) * h - k * h * (1 - h); };
function trunkAt(a, y) {
    const d = [Math.sin(a), 0, Math.cos(a)], plain = WIDE(y), lip = free(a) * 0.0052 * smooth(0.0895, 0.0912, y) * smooth(0.122, 0.095, y), flat = 1 + 0.06 * Math.abs(d[0]) * smooth(0.09, 0.14, y), r0 = plain * flat + lip; if (y > 0.09 || y < 0.03) return V.add([0, y, 0], V.mul(d, r0));
    // (Its eyes stand out of it, each on a low hill, a ridge over it.)
    const e = [EYE.at[0] * Math.sign(d[0] || 1), EYE.at[1], EYE.at[2]], over = V.add(e, [0.0005 * Math.sign(d[0] || 1), 0.0085, -0.001]), f = (r) => { const p = V.add([0, y, 0], V.mul(d, r)); return soft(soft(r - r0, V.len(V.sub(p, e)) - 0.0126, 0.009), V.len(V.sub(p, over)) - 0.0085, 0.007); };
    let lo = 0.012, hi = 0.058; if (f(hi) < 0) return V.add([0, y, 0], V.mul(d, hi)); for (let r = hi; r > lo; r -= 0.002) if (f(r) < 0) { lo = r; hi = r + 0.002; break; } for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2; if (f(m) < 0) lo = m; else hi = m; } return V.add([0, y, 0], V.mul(d, hi));
}

// ── Its arms and the web between them ────────────────────────────────────────
/** Its web: as wide as from arm to arm to here, then drawn back to them in a hollow edge. How much of the way to the next arm it goes, s along (0.5: to where they meet). */
export const WEB = [0.068, 0.185], webbed = (s) => (s <= WEB[0] ? 0.5 : s >= WEB[1] ? 0 : 0.5 * (1 - Math.sqrt(1 - ((WEB[1] - s) / (WEB[1] - WEB[0])) ** 2)) ** 1.0);
/** What of it is no fault, for the judges: skin that is a web, and is there to be drawn out (as it is made its arms lie straight out from it). */
export const MEANT = { thin: /^limb/, seen: /^eye[LR]$/ /* (through the opening of its lids, which its look cuts) */, apart: /^eye[LR]$/ /* (the lip of its lids, a ring laid in that opening) */, web: ([x, y, z]) => { const far = Math.hypot(x, z), a = Math.atan2(x, z) * ARMS / TAU - 0.5, off = Math.abs(a - Math.round(a)) * TAU / ARMS, s = far * Math.cos(off) - ROOT; return y < 0.03 && s > -0.01 && s < WEB[1] && far * Math.sin(off) > 0.85 * thick(Math.max(0, s)); } };
const SIDE = 1.92, UNDER = 0.74, OUT = 30, ACROSS = 10, BELOW = 14, HEM = 0.0006, ROOTED = 0.0030;      // (ROOTED: how much thicker it is where it goes into an arm) (how far round from its top the web is set on (rad); how flat it is beneath; how many places round its back, across half a web, under it)
/** A place on an arm: s along it, a round it from its top to its left (rad). */
const onArm = (i, s, a) => { const r = thick(s), c = Math.cos(a), low = c < 0 ? UNDER : 1; return V.add(V.mul(outward(i), ROOT + s), V.add(V.mul(aside(i), r * Math.sin(a)), [0, r * c * low, 0])); };

/** Its whole skin: { P, N, U, C, I, W, B, a, b, who }.
 *  a: x, y, z of the place on its own arm it is counted from, and how far it is from there to the next arm; b: the same place on that arm; who: what carries it (carried()): kind, which, how far along, and the other arm (-1: none).
 *  C: how much of its back it is (0 beneath .. 1); how far from its mantle's end (0) by its crown (0.35) to an arm's (1); of a web; round (0..1). U: metres along and round. */
// (fine: along; round: how many places about its trunk to one of its arms' backs. Its shadow is traced: should it be gone, the engine's log says whether the rays had room for all there is.)
export function skin({ fine = 1.0, round: turns = 1 } = {}) {
    const P = [], U = [], C = [], I = [], A = [], Bq = [], who = [], put = (p, u, c, kind, which, q, a = p, f = 0, b = a, other = -1) => { P.push(...p); U.push(...u); C.push(...c); A.push(...a, f); Bq.push(...b, 0); who.push(kind, which, q, other); return P.length / 3 - 1; };
    const quad = (a, b, c, d) => { I.push(a, c, b, a, d, c); };
    // (Round an arm, from the middle of one web over its back to the middle of the next, and back beneath. t: how far across the web, -1 .. 1.)
    const round = []; for (let j = 0; j <= ACROSS; j++) round.push({ web: -(1 - j / ACROSS) || -1e-9, top: 1 }); for (let j = 1; j < OUT; j++) round.push({ a: -SIDE + 2 * SIDE * j / OUT, top: 1 }); for (let j = 0; j <= ACROSS; j++) round.push({ web: j / ACROSS || 1e-9, top: 1 });
    for (let j = 0; j <= ACROSS; j++) round.push({ web: 1 - j / ACROSS || 1e-9, top: 0 }); for (let j = 1; j < BELOW; j++) round.push({ a: SIDE + (TAU - 2 * SIDE) * j / BELOW, top: 0 }); for (let j = 0; j <= ACROSS; j++) round.push({ web: -j / ACROSS || -1e-9, top: 0 }); const many = round.length, dorsal = 2 * ACROSS + OUT + 1;
    const S = []; for (let s = 0.014; s < LONG;) { S.push(s); s += (0.0018 - 0.0008 * s / LONG) / fine; } S.push(LONG);
    const place = (i, s, g) => {
        const q = alongArm(s), along = 0.35 + 0.65 * s / LONG, r = thick(s); if (g.web === undefined) { const p = s >= LONG ? V.mul(outward(i), ROOT + LONG + 0.0005) : onArm(i, s, g.a); return { p, a: p, f: 0, b: p, q, other: -1, c: [g.top ? smooth(-0.45, 0.35, Math.cos(g.a)) : 0, along, 0, (g.a + SIDE) / TAU], u: [s, g.a * r] }; }
        const side = Math.sign(g.web), to = (i + side + ARMS) % ARMS, p0 = onArm(i, s, side * SIDE), p1 = onArm(to, s, -side * SIDE), f = Math.abs(g.web) * webbed(s), up = (g.top ? 1 : -1) * (HEM + ROOTED * smooth(0.26, 0, f) ** 2 * smooth(0, 0.03, f) * r / 0.0124) * Math.min(1, 6 * (webbed(s) - f) + (s < WEB[0] ? 1 : 0)) * smooth(0, 0.08, webbed(s)), a = V.add(p0, [0, up, 0]), b = V.add(p1, [0, up, 0]);
        return { p: V.mix(a, b, f), a, f, b, q, other: to, c: [g.top ? 0.35 : 0, along, smooth(0, 0.20, f), g.top ? (side < 0 ? 0 : 0.61) : 0.9], u: [s, side * (SIDE * r + f * V.len(V.sub(b, a)))] };
    };
    const arm = []; for (let i = 0; i < ARMS; i++) { const from = P.length / 3; arm.push(from); for (const s of S) for (const g of round) { const h = place(i, s, g); put(h.p, h.u, h.c, 1, i, h.q, h.a, h.f, h.b, h.other); }
        for (let k = 0; k + 1 < S.length; k++) for (let j = 0; j < many; j++) { const n = (j + 1) % many; /* (where two webs are one, there is no edge to close) */ if ((j === dorsal - 1 || j === many - 1) && S[k + 1] <= WEB[0]) continue; const o = from + k * many; quad(o + j, o + n, o + many + n, o + many + j); } }
    // Its trunk, from the end of its mantle down, and out over each arm's root: `turns` times as many places round it as the arms' backs have.
    const some = ARMS * (dorsal - 1), ring = some * turns, at = (c) => { const e = c / turns, i = Math.floor(e / (dorsal - 1)) % ARMS, j = e % (dorsal - 1); return [i, j]; }, Y = []; for (let y = 0.2149; y > 0.0335; y -= (y > 0.206 || y < 0.084 ? 0.0009 : 0.0014) / fine) Y.push(y); /* (closest about its eyes, which are seen from near) */
    const between = (i, j) => { const a = Math.floor(j), u = j - a, h = place(i, S[0], round[a]); if (u < 1e-6) return h; const g = place(i, S[0], round[a + 1]); return { ...h, p: V.mix(h.p, g.p, u), c: h.c.map((v, e) => v + (g.c[e] - v) * u), other: h.other >= 0 ? h.other : g.other }; }, over = (j) => { const a = Math.floor(j), u = j - a, w = (g) => (g.web === undefined ? 0 : Math.abs(g.web)), t = (g) => (g.web === undefined ? Math.cos(g.a) ** 2 : 0); return u < 1e-6 ? [w(round[a]), t(round[a])] : [w(round[a]) * (1 - u) + w(round[a + 1]) * u, t(round[a]) * (1 - u) + t(round[a + 1]) * u]; }; const body = P.length / 3, angle = (c) => { const [i, j] = at(c); return way(i) + (j / (dorsal - 1) - 0.5) * TAU / ARMS; };
    for (const y of Y) for (let c = 0; c < ring; c++) { const a = angle(c), p = trunkAt(a, y); put(p, [-y, a * 0.036], [0.62 + 0.38 * Math.cos(a), 0.35 * (0.215 - y) / 0.2, 0, a / TAU], 0, 0, upTrunk(y)); }
    // (Its last ring to an arm's first: each place goes down the one and out along the other.)
    const JOIN = Math.round(15 * fine), last = Y.at(-1); for (let k = 1; k < JOIN; k++) for (let c = 0; c < ring; c++) {
        const [i, j] = at(c), u = k / JOIN, a = angle(c), p0 = trunkAt(a, last), h = between(i, j), [web, top] = over(j), p3 = h.p, d = outward(i), p1 = V.add(p0, [0, -0.012, 0]), p2 = V.sub(p3, V.mul(V.unit(V.add(d, [0, -0.55 * top, 0])), 0.013)), b = [(1 - u) ** 3, 3 * u * (1 - u) ** 2, 3 * u * u * (1 - u), u ** 3], p = [0, 1, 2].map((e) => b[0] * p0[e] + b[1] * p1[e] + b[2] * p2[e] + b[3] * p3[e]);
        const c4 = [h.c[0] * u + (0.62 + 0.38 * Math.cos(a)) * (1 - u), 0.33 + 0.02 * u, h.c[2] * u, a / TAU], uv = [-last + 0.03 * u, a * 0.036], b0 = h.q; if (u < 0.4) put(p, uv, c4, 0, 0, Math.max(0, upTrunk(Math.max(0.0081, p[1])) * (1 - u / 0.4))); else put(p, uv, c4, 1, i, -1.2 + (b0 + 1.2) * (u - 0.4) / 0.6, p, 0.5 * web, p, web > 0 ? h.other : -1); }
    const rings = Y.length + JOIN - 1; for (let k = 0; k + 1 < rings; k++) for (let c = 0; c < ring; c++) { const o = body + k * ring, n = (c + 1) % ring; quad(o + c, o + n, o + ring + n, o + ring + c); } const o = body + (rings - 1) * ring, half = Math.floor(turns / 2); for (let c = 0; c < some; c++) { const [i, j] = at(c * turns), v = (e) => o + (c * turns + e) % ring; for (let e = 0; e < turns; e++) I.push(v(e), arm[i] + j + (e < half ? 0 : 1), v(e + 1)); I.push(v(half), arm[i] + j, arm[i] + j + 1); }
    const tip = put([0, 0.2151, 0], [-0.215, 0], [0.6, 0, 0, 0], 0, 0, upTrunk(0.215)); for (let c = 0; c < ring; c++) I.push(tip, body + c, body + (c + 1) % ring);
    // Its lids' edge: a thick round lip of skin about each eye, from down on the ball, out and over, to under the skin about it. (Which: 7, by which the card knows it, and draws it together as the lids shut; round: 2.)
    { const w = EYE.way, sd = V.unit(V.cross([0, 1, 0], w)), ov = V.cross(w, sd), K = 144, LIP = [[0.79, -0.0022], [0.795, -0.0006], [0.805, 0.0005], [0.84, 0.0014], [0.91, 0.0021], [1.00, 0.0024], [1.10, 0.0021], [1.20, 0.0012], [1.32, 0.0002], [1.46, -0.0012]];
        for (const s of [1, -1]) { const from = P.length / 3, at = (e, j) => { const g = j / K * TAU, [k, h] = LIP[e], fold = 1 + 0.025 * Math.sin(3 * g + 1), x = LIDS[0] * k * fold * Math.cos(g), y = LIDS[1] * k * fold * Math.sin(g), r = Math.hypot(x, y), brow = 1 + 0.5 * Math.max(0, Math.sin(g)), z = Math.max(Math.sqrt(Math.max(0, EYE.r ** 2 - r * r)), e > 4 ? Math.sqrt(Math.max(0, 0.0129 ** 2 - r * r)) : 0) + h * (h > 0 ? brow : 1), p = V.add(EYE.at, V.add(V.mul(w, z), V.add(V.mul(sd, x), V.mul(ov, y)))); return [s * p[0], p[1], p[2]]; };
            for (let e = 0; e < LIP.length; e++) for (let j = 0; j < K; j++) { const p = at(e, j); put(p, [-p[1], p[2]], [0.9, 0.35 * (0.215 - p[1]) / 0.2, 0, 2], 0, 7, upTrunk(p[1])); }
            const a = at(5, 0), out = V.cross(V.sub(at(5, 1), a), V.sub(at(6, 0), a)), good = V.dot(out, V.sub(a, [s * EYE.at[0], EYE.at[1], EYE.at[2]])) > 0; for (let e = 0; e + 1 < LIP.length; e++) for (let j = 0; j < K; j++) { const n = (j + 1) % K, o = from + e * K; if (good) I.push(o + j, o + n, o + K + n, o + j, o + K + n, o + K + j); else I.push(o + j, o + K + n, o + n, o + j, o + K + j, o + K + n); } } }
    // Beneath: from each arm's root in to its mouth.
    const low = many - dorsal, under = ARMS * (low - 1), IN = 7, mouth = P.length / 3, first = (c) => { const i = Math.floor(c / (low - 1)), j = c % (low - 1); return arm[i] + dorsal + (low - 1 - j); }; for (let k = 1; k <= IN; k++) for (let c = 0; c < under; c++) { const v = first(c), u = k / IN, p = [P[3 * v] * (1 - u), P[3 * v + 1] * (1 - u) + 0.004 * u * u, P[3 * v + 2] * (1 - u)]; const w = who.slice(4 * v, 4 * v + 4); put(p, [0.014 * (1 - u), 0], [0, 0.33, 0, 0.9], 1, w[1], w[2] - 1.9 * Math.min(1, 1.6 * u), p, w[3] >= 0 ? A[4 * v + 3] : 0, p, w[3]); }
    for (let k = 0; k < IN; k++) for (let c = 0; c < under; c++) { const n = (c + 1) % under, p = (r, e) => (r ? mouth + (r - 1) * under + e : first(e)); quad(p(k, c), p(k, n), p(k + 1, n), p(k + 1, c)); }
    return finished({ P, U, C, I, A, Bq, who });
}
/** What was laid out, as the card and the tools take it: its normals (one where two places are one), and the four bones that hold each most. */
function finished({ P, U, C, I, A, Bq, who }) {
    const n = P.length / 3, p = Float32Array.from(P), i = Uint32Array.from(I), N = normalsOf(p, i), W = new Float32Array(4 * n), B = new Uint32Array(4 * n), at = new Map();
    for (let v = 0; v < n; v++) { const k = `${Math.round(p[3 * v] * 2e5)},${Math.round(p[3 * v + 1] * 2e5)},${Math.round(p[3 * v + 2] * 2e5)}`, l = at.get(k); if (l) l.push(v); else at.set(k, [v]); }
    for (const l of at.values()) if (l.length > 1) { let s = [0, 0, 0]; for (const v of l) s = V.add(s, [N[3 * v], N[3 * v + 1], N[3 * v + 2]]); if (V.len(s) < 0.2) continue; s = V.unit(s); for (const v of l) N.set(s, 3 * v); }
    for (let v = 0; v < n; v++) { const f = A[4 * v + 3], [kind, which, q, other] = who.slice(4 * v, 4 * v + 4), sum = new Map(), add = (l, g) => { for (const [b, w] of l) sum.set(b, (sum.get(b) ?? 0) + g * w); }; add(carried(kind, which, q), 1 - f); if (other >= 0 && f > 0) add(carried(kind, other, q), f); const l = [...sum].sort((x, y) => y[1] - x[1]).slice(0, 4), all = l.reduce((s, [, w]) => s + w, 0); l.forEach(([b, w], e) => { B[4 * v + e] = b; W[4 * v + e] = w / all; }); }
    return { P: p, N, U: Float32Array.from(U), C: Float32Array.from(C), I: i, W, B, a: Float32Array.from(A), b: Float32Array.from(Bq), who: Float32Array.from(who) };
}

// ── What stands up on it ─────────────────────────────────────────────────────
/** Its papillae: for each place of its skin, how high it is lifted when they stand (m), and which way that rises there (its slope, as it was made). The great ones are few, over its eyes, on its mantle and down the backs of its arms; small ones stand between them. */
export function papillae({ P, N, C, who }) {
    const n = P.length / 3, rnd = random(31), out = new Float32Array(4 * n), cell = 0.011, grid = new Map(), key = (x, y, z) => `${Math.floor(x / cell)},${Math.floor(y / cell)},${Math.floor(z / cell)}`, list = [], near = (p, f) => { const [x, y, z] = p.map((v) => Math.floor(v / cell)); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) for (const g of grid.get(`${x + a},${y + b},${z + c}`) ?? []) f(g); };
    const at = (v) => [P[3 * v], P[3 * v + 1], P[3 * v + 2]], put = (g) => { let ok = true; near(g.p, (h) => { if (V.len(V.sub(h.p, g.p)) < 0.80 * (g.r + h.r)) ok = false; }); if (!ok) return; list.push(g); const k = key(...g.p); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(g); };
    const eye = (p) => V.len(V.sub([Math.abs(p[0]), p[1], p[2]], EYE.at));
    for (const s of [1, -1]) for (const [d, r, h] of [[[0.0312, 0.0755, 0.0050], 0.0060, 0.0056], [[0.0297, 0.0745, -0.0060], 0.0050, 0.0036], [[0.0287, 0.0730, 0.0145], 0.0046, 0.0032]]) { let best = 0, m = 9; for (let v = 0; v < n; v++) { const e = V.len(V.sub(at(v), [s * d[0], d[1], d[2]])); if (e < m) { m = e; best = v; } } put({ p: at(best), r, h, n: [N[3 * best], N[3 * best + 1], N[3 * best + 2]] }); }
    for (const [many, r0, r1, h0, h1] of [[2600, 0.0050, 0.0074, 0.0026, 0.0052], [30000, 0.0028, 0.0045, 0.0010, 0.0026], [150000, 0.0013, 0.0024, 0.0003, 0.0009]]) for (let k = 0; k < many; k++) { const v = Math.floor(rnd() * n), back = C[4 * v], along = C[4 * v + 1]; if (back < 0.30 || C[4 * v + 2] > 0.6 * rnd() + 0.2) continue; const p = at(v), arm = who[4 * v] === 1, s = arm ? (along - 0.35) / 0.65 : 0, small = arm ? 1 - 0.80 * s : 1, room = arm ? thick(s * LONG) : 0.03, r = (r0 + (r1 - r0) * rnd()) * (0.35 + 0.65 * small); if (r > 0.62 * room || (eye(p) < 0.0155 && r > 0.0022) || eye(p) < 0.0128) continue; put({ p, r, h: (h0 + (h1 - h0) * rnd() ** 1.6) * small * smooth(0.25, 0.6, back), n: [N[3 * v], N[3 * v + 1], N[3 * v + 2]] }); }
    // (None is a point: each is a soft heap, the greater ones with lesser knobs about them and on them, as weed and sponge are.)
    for (const g of [...list]) { if (g.r < 0.0030) continue; const x = V.unit(V.cross(g.n, [0.3, 0.9, 0.2])), z = V.cross(g.n, x), many = 5 + Math.floor(5 * rnd()); for (let k = 0; k < many; k++) { const a = TAU * (k + 0.7 * rnd()) / many, d = g.r * (0.30 + 0.55 * rnd()), c = { p: V.add(g.p, V.add(V.mul(x, d * Math.cos(a)), V.mul(z, d * Math.sin(a)))), n: g.n, r: Math.max(0.0012, g.r * (0.22 + 0.24 * rnd())), h: g.h * (0.12 + 0.24 * rnd()) }, at = key(...c.p); if (!grid.has(at)) grid.set(at, []); grid.get(at).push(c); } }
    for (let v = 0; v < n; v++) { const p = at(v); let h = 0, g = [0, 0, 0]; if (who[4 * v] === 0 && who[4 * v + 1] === 7) continue; near(p, (q) => { const d = V.sub(p, q.p), l = V.len(d) / (1.15 * q.r); if (l >= 1 || q.n[0] * N[3 * v] + q.n[1] * N[3 * v + 1] + q.n[2] * N[3 * v + 2] < 0.2) return; /* (a round top on a broad foot) */ const y = 1 - l * l, e = y * y, de = -4 * l * y / (1.15 * q.r); h += q.h * e; g = V.add(g, V.mul(V.unit(d), q.h * de)); }); out.set([h, ...g], 4 * v); }
    return { lift: out, many: list.length };
}

// ── Its suckers: cups on short stalks, two rows down each arm, each a shape ──
const CUP = [[0.50, -0.25], [0.60, 0.22], [0.94, 0.50], [1.00, 0.66], [0.90, 0.72], [0.62, 0.60], [0.36, 0.50], [0.27, 0.42], [0.20, 0.10], [0, 0.04]];
export const sucker = (s) => { const u = s / LONG; return 0.0058 * smooth(-0.05, 0.13, u) * (1 - u) ** 0.92 + 0.00032; };
export function suckers() {
    const P = [], U = [], C = [], I = [], A = [], Bq = [], who = [], rnd = random(4); let count = 0;
    for (let i = 0; i < ARMS; i++) { let side = 1; for (let s = 0.012; s < 0.985 * LONG; side = -side, count++) { const r = sucker(s) * (0.92 + 0.14 * rnd()), t = thick(s), M = s > 0.72 * LONG ? 8 : 14, off = side * Math.min(0.52 * t, 1.02 * r), at = V.add(V.mul(outward(i), ROOT + s), V.add(V.mul(aside(i), off), [0, -UNDER * t * Math.sqrt(Math.max(0.1, 1 - (off / t) ** 2)), 0])), tilt = V.unit([0, -1, 0].map((v, e) => v + 0.42 * side * aside(i)[e])), x = outward(i), y = V.cross(tilt, x), q = alongArm(s), from = P.length / 3;
        for (const [k, [w, z]] of CUP.entries()) for (let j = 0; j < M; j++) { const g = j / M * TAU, p = V.add(at, V.add(V.mul(tilt, z * r), V.mul(V.add(V.mul(x, Math.cos(g)), V.mul(y, Math.sin(g))), w * r))); P.push(...p); U.push(w, k / (CUP.length - 1)); C.push(0, 0.35 + 0.65 * s / LONG, 0, rnd() * 0 + (count * 0.618) % 1); A.push(...p, 0); Bq.push(...at, r); who.push(1, i, q, -1); if (k + 1 < CUP.length) { const n = (j + 1) % M, o = from + k * M; I.push(o + j, o + M + n, o + M + j, o + j, o + n, o + M + n); } }
        s += 1.06 * r + 0.0002; } }
    return { ...finished({ P, U, C, I, A, Bq, who }), count };
}
/** Its siphon: a soft tube out from under its mantle, open at its end. */
export function siphon() {
    const P = [], U = [], C = [], I = [], A = [], Bq = [], who = [], a = AT[8], b = AT[9], d = V.unit(V.sub(b, a)), x = V.unit(V.cross([1, 0, 0], d)), y = V.cross(d, x), M = 26, rows = []; for (let k = 0; k <= 16; k++) { const u = k / 16; rows.push([-0.012 + 0.050 * u, 0.0135 - 0.0082 * smooth(0, 1.0, u) ** 0.8 + 0.0007 * smooth(0.9, 1, u)]); } for (let k = 1; k <= 7; k++) rows.push([0.038 - 0.0026 * k, 0.0046 - 0.0002 * k]);
    const long = V.len(V.sub(b, a)); rows.forEach(([z, r], k) => { for (let j = 0; j < M; j++) { const g = j / M * TAU, p = V.add(V.add(a, V.mul(d, z)), V.mul(V.add(V.mul(x, Math.cos(g)), V.mul(y, Math.sin(g))), r)); P.push(...p); U.push(z, r * g); C.push(0.35, 0.25, 0, k > 16 ? 2 : j / M); A.push(...p, 0); Bq.push(...p, 0); who.push(3, 0, clamp(z / long, -0.5, 1.99), -1); if (k + 1 < rows.length) { const n = (j + 1) % M, o = k * M; I.push(o + j, o + n, o + M + n, o + j, o + M + n, o + M + j); } } });
    return finished({ P, U, C, I, A, Bq, who });
}
export const eyes = () => { const e = eyeballs([1, -1].map((s) => ({ at: [s * EYE.at[0], EYE.at[1], EYE.at[2]], way: [s * EYE.way[0], EYE.way[1], EYE.way[2]], r: EYE.r, bone: OF[s > 0 ? 'eyeL' : 'eyeR'] })), 96), n = e.P.length / 3; return finished({ P: [...e.P], U: [...e.U], C: Array.from({ length: 4 * n }, (_, i) => (i % 4 === 3 ? 1 : 0)), I: [...e.I], A: Array.from({ length: 4 * n }, (_, i) => (i % 4 < 3 ? e.P[3 * (i >> 2) + i % 4] : 0)), Bq: new Array(4 * n).fill(0), who: Array.from({ length: 4 * n }, (_, i) => [2, e.B[4 * (i >> 2)], 0, -1][i % 4]) }); };

export const skinOf = () => skin({ fine: 0.62 });
/** Its trunk and arms as round-ended parts, for the tools that go by those. */
const parts = () => { const L = []; for (let i = 0; i + 1 < TRUNK.length; i++) L.push({ a: AT[i], b: AT[i + 1], ra: WIDE(Math.max(0.03, AT[i][1])), rb: WIDE(AT[i + 1][1]), bone: i }); for (let i = 0; i < ARMS; i++) for (let k = 0; k < LINKS; k++) L.push({ a: AT[link(i, k)], b: V.mul(outward(i), ROOT + ALONG[k + 1]), ra: thick(ALONG[k]), rb: thick(ALONG[k + 1]), bone: link(i, k) }); return L; };
export const make = making({ names: NAMES, at: AT, up: UP, skinOf, parts });
