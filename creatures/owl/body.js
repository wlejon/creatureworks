// A great grey owl, life size: two thirds of a metre from its crown to the end of its tail, more than half of that feathers. It stands on y = 0, upright, its face to +z.
// Its bones are laid out as the birds' that fly here have them (motion/trip.js), its body lying level; how it stands is what those make of it with its body held up,
// and its skin and every feather of it are made on it as it stands.
import { V, clamp, mul, rx, smooth, turn } from '../../bodies/vec.js';
import { evened, neighbours, normalsOf, taubin } from '../../bodies/hide.js';
import { making } from '../../bodies/plain.js';
import { feathers } from '../../bodies/feathers.js';
import { TIP } from '../../motion/perch.js';
import { trip } from '../../motion/trip.js';

const RAD = Math.PI / 180, mix = (a, b, t) => a + (b - a) * t;
export const UPRIGHT = 66, MIDDLE = [0, 0.27, 0];
/** Where a place on it as it stands is with its body laid level, as its rig has it. */
const laid = (p) => V.add(MIDDLE, turn(rx(UPRIGHT * RAD), V.sub(p, MIDDLE)));
export const HEAD = [0, 0.452, 0.014], EYE = { at: [0.0290, 0.4830, 0.0625], way: V.unit([0.10, -0.02, 0.99]), r: 0.0128 }, NECKS = 12;
/** Its eyes themselves: great tubes that cannot turn, set deep, of which only the front shows in its face; `seen`: how much of a ball's half that is. */
export const BALL = { at: [EYE.at[0], EYE.at[1], 0.0497], r: 0.0168, seen: 0.68 };
/** What is meant, for judge/faults.js. Its wings are made through its flank and laid over it as they are drawn (look.js, `lie`); its lids, open, lie in under its face. */
export const MEANT = { seen: /^(lid|under|nail|f|g|arm|hand|upper)[+-]/ };

// ── Its wings' and its tail's feathers: where each is on its bones ───────────
const across = (i, n, shift, low, high, round = 0) => { const a = (i + shift) / (n - 0.5), mid = 0.45 * low + 0.55 * high; return mix(mix(low, mid, round), mix(high, mid, round), a); };
export function wingFeathers() {
    // (No two of a row are quite as long or lie quite the same way; and those to either side of its wrist go part of the way with its hand, so that there is no step there.)
    const odd = (i) => { const v = Math.sin(12.9898 * i + 4.1) * 43758.5453; return 2 * (v - Math.floor(v)) - 1; }, LOOSE = { prime: 0.012, second: 0.030, third: 0.05, great: 0.09, middle: 0.12, less: 0.14, under: 0.17 };
    const F = [], put = (n, f) => { for (let i = 0; i < n; i++) { const g = f(i, i / (n - 1)), q = F.length, bit = LOOSE[g.row]; F.push({ ...g, long: g.long * (1 + bit * odd(q)), wide: g.wide * (1 + 0.5 * bit * odd(q + 77)), spread: g.spread + (bit < 0.02 ? 0.8 : 1.8) * odd(q + 31), ...(g.on === 'hand' ? { joins: mix(0.55, 1, smooth(0, 0.55, g.u)) } : g.on === 'upper' ? {} : { joins: mix(0.50, 0, smooth(-0.05, 0.62, g.u)) }) }); } };
    // Ten on its hand, thirteen on its forearm, six by its body; then row on row over their roots, and one row under them.
    put(10, (j) => { const i = 9 - j; return { row: 'prime', on: 'hand', u: 0.06 + 0.94 * i / 9, shut: -99 + 1.1 * i, spread: mix(-82, 4, (i / 9) ** 1.05), up: 0, long: [0.252, 0.262, 0.278, 0.296, 0.315, 0.330, 0.336, 0.328, 0.300, 0.252][i], wide: 0.066, lead: mix(0.42, 0.28, i / 9), notch: i > 5 ? 0.24 : 0, tip: 0.34, bends: mix(0.35, 1, i / 9), droop: 0.05, low: 0.012 + 0.0022 * (9 - i), rise: 0.007 }; });
    put(13, (i) => ({ row: 'second', on: 'fore', u: i / 13, shut: -99 - i, spread: -84 - 1.2 * i, up: 0.003, long: 0.242 - 0.0015 * i, wide: 0.066, lead: 0.42, tip: 0.36, bends: 0.45, droop: 0.05, low: mix(0.034, -0.014, i / 12), rise: 0.010 }));
    put(6, (i) => ({ row: 'third', on: 'upper', u: i / 5.5, shut: -110 - i, spread: -97 + 2 * i, up: 0.013, lift: 1, long: 0.215 - 0.010 * i, wide: 0.062, lead: 0.45, tip: 0.4, bends: 0.3, low: mix(-0.014, -0.027, i / 5), rise: 0.0125 }));
    put(14, (i, k) => ({ row: 'great', on: 'cover', u: -0.04 + 1.04 * k, shut: -99 - i, spread: -82 - 1.4 * i, up: 0.012, lift: 3, long: 0.140, wide: 0.048, tip: 0.5, low: across(i, 14, 0, 0.034, -0.024), rise: 0.0145 }));
    put(14, (i, k) => ({ row: 'middle', on: 'cover', u: -0.02 + 1.02 * k, shut: -99 - i, spread: -82 - 1.4 * i, up: 0.019, lift: 4, long: 0.096, wide: 0.042, tip: 0.5, low: across(i, 14, 0.5, 0.034, -0.024, 0.1), back: 0.022, rise: 0.0160 }));
    put(14, (i, k) => ({ row: 'less', on: 'cover', u: -0.04 + 1.04 * k, shut: -99 - i, spread: -80 - 1.4 * i, up: 0.024, lift: 4, long: 0.070, wide: 0.036, tip: 0.55, low: across(i, 14, 0, 0.032, -0.024, 0.25), back: 0.042, rise: 0.0170 }));
    put(12, (i, k) => ({ row: 'less', on: 'cover', u: 0.0 + 1.0 * k, shut: -99 - i, spread: -76 - 1.4 * i, up: 0.022, lift: 4, long: 0.056, wide: 0.032, tip: 0.55, low: across(i, 12, 0.5, 0.030, -0.022, 0.4), back: 0.060, rise: 0.0170 }));
    put(8, (i, k) => ({ row: 'great', on: 'upper', u: i / 7, shut: -110, spread: -97 + 2 * i, up: 0.022, lift: 3, long: 0.120, wide: 0.050, tip: 0.5, low: mix(0, -0.028, k), rise: 0.0155 }));
    put(8, (i, k) => ({ row: 'less', on: 'upper', u: i / 7, shut: -108, spread: -94 + 2 * i, up: 0.026, lift: 4, long: 0.080, wide: 0.044, tip: 0.55, low: mix(0, -0.028, k), back: 0.03, rise: 0.0165 }));
    put(10, (i, k) => ({ row: 'great', on: 'hand', u: 0.04 + 0.9 * k, shut: -99, spread: mix(-82, -6, k), up: 0.011, lift: 3, long: mix(0.130, 0.098, k), wide: 0.040, lead: 0.45, tip: 0.5, low: 0.014 + 0.0014 * i, rise: 0.0085 }));
    put(10, (i, k) => ({ row: 'less', on: 'hand', u: 0.02 + 0.9 * k, shut: -99, spread: mix(-80, -4, k), up: 0.015, lift: 4, long: mix(0.076, 0.056, k), wide: 0.032, tip: 0.55, low: 0.012 + 0.0014 * i, back: 0.01, rise: 0.0100 }));
    // Its lining: three rows, the longest greyest and most barred, so that it goes over into its flight feathers and does not end on them; right on over its wrist, and thinning out along its hand.
    for (const [n, m, long, tone, up, lift] of [[14, 9, 0.142, 0.95, -0.013, -2], [13, 8, 0.104, 0.6, -0.018, -3], [12, 7, 0.068, 0.2, -0.023, -4]]) {
        put(n, (i, k) => ({ row: 'under', on: 'cover', u: -0.06 + 1.06 * k, shut: -99 - i, spread: -82 - 1.4 * i * 13 / (n - 1), up, lift, long, wide: 0.046 - 0.08 * (0.142 - long), tip: 0.6, cup: 0, droop: -0.04, tone, low: mix(0.02, -0.014, k), rise: 0.003 }));
        put(m, (i, k) => ({ row: 'under', on: 'hand', u: 0.05 + 0.83 * k, shut: -99, spread: mix(-80, -14, k), up: up + 0.003, lift, long: long * mix(1, 0.62, k), wide: 0.042 - 0.06 * (0.142 - long), tip: 0.6, cup: 0, droop: -0.04, tone, low: 0.012, rise: 0.003 }));
    }
    return F;
}
const TAIL = Array.from({ length: 12 }, (_, i) => { const q = i - 5.5; return { side: q, up: 0.011 - 0.0005 * q * q /* (arched from side to side: seen edge on it is no needle) */, long: 0.295 - 0.0042 * Math.abs(q) ** 1.35 }; });

/** Its bones and its rig, as trip.js takes them. */
export function rigged() {
    const bones = [], put = (name, at) => bones.push({ name, at }), feathersOf = wingFeathers(), head = laid(HEAD), by = (p) => V.add(head, V.sub(p, HEAD)), neck = laid([0, 0.352, 0.006]);
    put('body', laid(MIDDLE)); for (let i = 0; i < NECKS; i++) put(`neck${i}`, V.mix(neck, head, i / NECKS)); put('head', head); put('jaw', by([0, 0.4600, 0.0800])); put('tail', laid([0, 0.138, -0.068]));
    const hip = laid([0.040, 0.150, -0.004]), foot = [0.040, 0.0135, 0], leg = [0.082, 0.072], toes = [{ turn: 8, long: 0.052 }, { turn: 38, long: 0.046 }, { turn: -28, long: 0.046 }, { turn: 20, long: 0.036, back: true }];
    for (const [k, s] of [['+', 1], ['-', -1]]) {
        for (const n of ['lid', 'under']) put(n + k, by([EYE.at[0] * s, EYE.at[1], EYE.at[2]]));
        for (const n of ['upper', 'arm', 'hand', 'shin', 'shank', 'foot']) put(n + k, [0, 0, 0]); toes.forEach((_, i) => { put(`toe${k}${i}`, [0, 0, 0]); put(`nail${k}${i}`, [0, 0, 0]); });
        feathersOf.forEach((f, i) => { put(`f${k}${i}`, [0, 0, 0]); if (f.bends) put(`g${k}${i}`, [0, 0, 0]); });
    }
    TAIL.forEach((_, i) => put(`t${i}`, [0, 0, 0]));
    const shoulder = laid([0.066, 0.352, -0.022]);
    return { bones, rig: { hip, leg, toes, foot, middle: MIDDLE, round: [laid([0, 0.17, -0.02]), laid([0, 0.38, 0.0]), 0.05], tuck: [78, 96, 120], stand: 0.1365, ahead: 0, level: 0, lids: [1, 0], bill: [0, 0, 0.09],
        tail: { slope: -0.02, fly: 0.03, feathers: TAIL }, wing: { at: shoulder, shutAt: V.add(shoulder, [0.006, -0.008, 0.004]), arm: [0.128, 0.158, 0.100], spread: [-16, 22, -6], lie: [78, 27, 2], pads: ['upper', 'arm', 'hand'], feathers: feathersOf } } };
}
export const BODY = rigged(), NAMES = BODY.bones.map((b) => b.name), OF = Object.fromEntries(NAMES.map((n, i) => [n, i]));
export const FLY = { cruise: 6.0, rate: [2.6, 3.6], amp: [36, 54], mid: [9, 13], fold: [0.36, 0.44], wrist: [22, 30], pitch: [8, -6], bend: 36, down: 0.54, hold: { flap: 7, fore: 2, hand: 3, bend: 22 }, soft: 0.30, tuck: 0.5 };
/** How each bone lies as it stands: { M, at }, M its nine numbers. */
export const STAND = (() => { const s = trip(BODY, { time: 1, gravity: 9.81, breath: 0, perches: [{ at: [3 - 0.036, 0], lean: -UPRIGHT, round: 0.036 }], flights: [], fly: FLY, moves: {} }).pose(0); return { M: s.M, at: s.at.map(([x, y, z]) => [x, y - 3, z]) }; })(); // (on a bough, so that its tail hangs and its toes are bent)
/** The same, its wings held open. */
export const opened = () => { const s = trip(BODY, { time: 2, gravity: 9.81, breath: 0, perches: [{ at: [3 - 0.036, 0], lean: -UPRIGHT, round: 0.036 }], flights: [], fly: FLY, moves: { fold: [[0, -1, 0.1]] } }).pose(1); return { M: s.M, at: s.at.map(([x, y, z]) => [x, y - 3, z]) }; };
export const AT = STAND.at;
/** What trip.js's places and turns come to: each bone by how it has gone from where it is as it stands, sixteen numbers. */
export const gone = ({ M, at }, out = new Float32Array(16 * NAMES.length)) => { for (let i = 0; i < NAMES.length; i++) { const A = STAND.M[i], p = AT[i], T = mul(M[i], [A[0], A[3], A[6], A[1], A[4], A[7], A[2], A[5], A[8]]), o = 16 * i; for (let r = 0; r < 3; r++) { for (let c = 0; c < 3; c++) out[o + 4 * c + r] = T[3 * r + c]; out[o + 4 * r + 3] = 0; out[o + 12 + r] = at[i][r] - V.dot([T[3 * r], T[3 * r + 1], T[3 * r + 2]], p); } out[o + 15] = 1; } return out; };
/** Whom each hangs from: only for what has to know how a hold may spread. */
export const UP = NAMES.map((n) => { const k = n.at(-1) === '+' || n.at(-1) === '-' ? n.at(-1) : n[1]; if (n === 'body') return -1; if (/^neck/.test(n)) return n === 'neck0' ? 0 : OF[`neck${+n.slice(4) - 1}`]; if (n === 'head') return OF[`neck${NECKS - 1}`]; if (/^(jaw|lid|under)/.test(n)) return OF.head; if (n === 'arm+' || n === 'arm-') return OF[`upper${k}`]; if (/^hand/.test(n)) return OF[`arm${k}`]; if (/^shank/.test(n)) return OF[`shin${k}`]; if (/^foot/.test(n)) return OF[`shank${k}`]; if (/^toe/.test(n)) return OF[`foot${n[3]}`]; if (/^nail/.test(n)) return OF[`toe${n.slice(4)}`]; return 0; });

// ── Its flesh ────────────────────────────────────────────────────────────────
export function parts() {
    const L = [], put = (bone, a, b, ra, rb, more = {}) => L.push({ a, b, ra, rb, bone: OF[bone], ...more }), both = (bone, a, b, ra, rb, more) => { for (const s of [1, -1]) put(bone + (s > 0 ? '+' : '-'), [a[0] * s, a[1], a[2]], [b[0] * s, b[1], b[2]], ra, rb, more); }, two = (bone, a, b, ra, rb, more) => { for (const s of [1, -1]) put(bone, [a[0] * s, a[1], a[2]], [b[0] * s, b[1], b[2]], ra, rb, more); };
    const B = { melt: 0.03, run: 1 }; put('body', [0, 0.128, -0.060], [0, 0.182, -0.014], 0.046, 0.098, { flat: 1.14, ...B }); put('body', [0, 0.182, -0.014], [0, 0.265, 0.014], 0.101, 0.116, { flat: 1.14, ...B }); put('body', [0, 0.265, 0.014], [0, 0.345, 0.006], 0.115, 0.109, { flat: 1.13, ...B });
    // (Its neck is as thick as its head is wide, for all that shows of it: down.)
    for (let i = 0; i < NECKS; i++) { const u = i / NECKS, w = (i + 1) / NECKS, at = (t) => [0, mix(0.345, 0.455, t), mix(0.006, -0.004, t)], r = (t) => mix(0.109, 0.087, smooth(0, 1, t)); put(`neck${i}`, at(u), at(w), r(u), r(w), { flat: 1.04, ...B }); }
    // Its head: broad, round above, its face a shallow dish about each eye with a ridge between them.
    put('head', [0, 0.474, 0.002], [0, 0.478, 0.012], 0.078, 0.076, { flat: 1.16, melt: 0.02 }); two('head', [0.026, 0.478, 0.020], [0.030, 0.476, 0.034], 0.058, 0.050, { melt: 0.02 });
    for (const s of [1, -1]) put('head', V.add([EYE.at[0] * s, EYE.at[1], EYE.at[2]], [0.010 * s, 0, 0.078]), V.add([EYE.at[0] * s, EYE.at[1], EYE.at[2]], [0.010 * s, 0, 0.079]), 0.078, 0.078, { cut: true, melt: 0.010 });
    put('head', [0, 0.522, 0.062], [0, 0.470, 0.080], 0.010, 0.011, { melt: 0.010 }); put('head', [0, 0.462, 0.070], [0, 0.446, 0.070], 0.016, 0.013, { melt: 0.012 });
    // Its wings' flesh, each piece on its bone as it lies shut; its legs, feathered to the claws.
    for (const [k, s] of [['+', 1], ['-', -1]]) {
        for (const [n, long, r0, r1, w] of [['upper', 0.128, 0.016, 0.012, 1.7], ['arm', 0.158, 0.013, 0.010, 1.8], ['hand', 0.100, 0.009, 0.004, 1.6]]) { const i = OF[n + k], M = STAND.M[i], c = AT[i], d = V.mul([M[0], M[3], M[6]], s * long * 0.46); put(n + k, V.sub(c, d), V.add(c, d), r0, r1, { melt: 0.004, own: true }); }
        const h = AT[OF[`shin${k}`]], a = AT[OF[`shank${k}`]], f = AT[OF[`foot${k}`]]; put(`shin${k}`, V.add(h, [0, -0.010, 0]), a, 0.050, 0.027, { mid: 0.046, melt: 0.022 }); put(`shank${k}`, a, V.add(f, [0, 0.004, 0]), 0.0240, 0.0160, { melt: 0.010 }); put(`foot${k}`, f, V.add(f, [0, 0, 0.006]), 0.0135, 0.0125, { flat: 1.2, melt: 0.006 });
        BODY.rig.toes.forEach((g, i) => { const n = AT[OF[`nail${k}${i}`]], q = STAND.M[OF[`nail${k}${i}`]], w = g.back ? -1 : 1, e = V.add(n, V.mul([q[2], q[5], q[8]], w * g.long * 0.36)); put(`toe${k}${i}`, f, n, 0.0115, 0.0100, { melt: 0.003 }); put(`nail${k}${i}`, n, e, 0.0100, 0.0078, { melt: 0.003 }); });
    }
    return L;
}
/** Its plain skin: { P, N, I, W, B }. */
export function skinOf(cell = 0.0045) {
    const made = bro.creature.flesh(parts().filter((p) => !p.own), { cell, melt: 0.012, share: 0.030, parents: UP }), P = Float32Array.from(made.positions), I = Uint32Array.from(made.indices), n = P.length / 3, near = neighbours(I, n), b = made.bones, name = (v) => NAMES[b[4 * v]];
    const N = normalsOf(P, I); taubin(P, near, () => 1, 6); normalsOf(P, I, N);
    const { W, B } = evened(made.weights, b, NAMES.length, near, (v) => { const k = name(v), y = P[3 * v + 1]; if (y > 0.33 && y < 0.450) return Math.round(mix(28, 2, smooth(0.405, 0.450, y))); /* (Where its chin lies on its neck, skin that goes with its head is next to skin that does not: what is drawn out as it reaches is spread wide.) */ return /^head/.test(k) ? 2 : /^neck/.test(k) ? 24 : /^(toe|nail|foot)/.test(k) ? 4 : /^sh/.test(k) ? 14 : 24; });
    // (Its neck is wrung right round: all of it that is at one height goes with the same two bones, or next to each other two places of it would be turned by different amounts and what is between drawn out.)
    for (let v = 0; v < n; v++) { const y = P[3 * v + 1], k = name(v); if (y < 0.340 || y > 0.455 || !/^(body|neck|head)/.test(k) || (k === 'head' && y > 0.412)) continue; const f = clamp((y - 0.345) / 0.110 * NECKS - 0.5, -1, NECKS - 0.001), i = Math.floor(f), u = f - i, of = (j) => (j < 0 ? OF.body : j >= NECKS ? OF.head : OF[`neck${j}`]); W.set([1 - u, u, 0, 0], 4 * v); B.set([of(i), of(i + 1), 0, 0], 4 * v); }
    return { P, N, I, W, B };
}
export const make = making({ names: NAMES, at: AT, up: UP, skinOf, parts });
/** The flesh of its wings, by itself (it lies under its feathers, against its side). */
export function armsOf(cell = 0.004) {
    const o = { P: [], N: [], I: [], W: [], B: [] }; // (each piece by itself: folded they lie in each other)
    for (const p of parts().filter((q) => q.own)) { const made = bro.creature.flesh([p], { cell, melt: 0.004 }), from = o.P.length / 3, n = made.positions.length / 3, N = normalsOf(Float32Array.from(made.positions), made.indices); for (const v of made.positions) o.P.push(v); for (const v of N) o.N.push(v); for (const i of made.indices) o.I.push(i + from); for (let i = 0; i < n; i++) { o.W.push(1, 0, 0, 0); o.B.push(p.bone, 0, 0, 0); } }
    return { P: new Float32Array(o.P), N: new Float32Array(o.N), I: new Uint32Array(o.I), W: new Float32Array(o.W), B: new Uint32Array(o.B) };
}

// ── Its feathers ─────────────────────────────────────────────────────────────
const PALE = [0.46, 0.44, 0.41], GREY = [0.20, 0.185, 0.170], DARK = [0.040, 0.034, 0.029], WHITE = [0.68, 0.67, 0.64], BLACK = [0.012, 0.010, 0.009];
/** What grows at a place of its skin. Kinds: 0 its back, 1 its breast, 2 its face, 3 flight and tail, 4 plain, 5 its crown and nape. */
const chance = ([x, y, z], k = 0) => { const v = Math.sin(x * 9173 + y * 7411 + z * 5387 + k * 1.7) * 43758.5453; return v - Math.floor(v); };
export const coat = (p, n) => { const g = grows(p, n); return g && { soft: [0.75, 1, 0.7, 0, 0.8, 0.7][g.kind], ...g, rise: g.rise * (g.kind === 2 ? 1 : 0.75 + 0.8 * chance(p) ** 2) }; };
/** Over those, further apart: loose ones, all barbs, that stand off it and break its outline. */
export const loose = (p, n) => {
    const g = grows(p, n), [x, y, z] = p, X = Math.abs(x); if (!g || g.kind === 2 || y < 0.05 || (z > 0.02 && y > 0.40 && Math.hypot(X - EYE.at[0], y - EYE.at[1]) < 0.088)) return null;
    const r = chance(p, 1), head = smooth(0.40, 0.46, y), leg = smooth(0.13, 0.09, y);
    // (Its flanks': long ones that hang out over the front edges of its shut wings.)
    if (Math.abs(n[0]) > 0.62 && z > 0.004 && z < 0.080 && y > 0.17 && y < 0.385) return { ...g, close: 0.55, free: true, soft: 0.9, long: 0.062, wide: 0.46, kind: 1, color: PALE, tone: smooth(0.15, 0.36, y), rise: 0.017 + 0.014 * r, curl: -0.1 + 0.25 * chance(p, 2), way: [0, -1, -0.45 - 0.5 * chance(p, 3)] };
    return { ...g, close: 1, free: true, soft: 1, long: g.long * mix(1.15, 0.95, head), wide: 0.42, rise: mix(mix(0.013, 0.008, head), 0.012, leg) * (0.5 + 1.1 * r), curl: -0.15 + 0.3 * chance(p, 2), way: V.add(V.unit(g.way), [0.5 * (chance(p, 3) - 0.5), 0, 0.3 * (chance(p, 4) - 0.5)]) };
};
function grows(p, n) {
    const [x, y, z] = p, X = Math.abs(x), ex = X - EYE.at[0], ey = y - EYE.at[1], d = Math.hypot(ex, ey), s = Math.sign(x) || 1, jowl = smooth(-0.012, -0.034, ey) /* (below, its face's rim lies further round) */, face = z > 0.030 - 0.034 * jowl && n[2] > 0.12 - 0.40 * jowl && y > 0.40, under = jowl * smooth(0.040, 0.050, X), disc = X < 0.046 && ey < -0.03 ? (X < 0.016 ? 0.058 : 0.076) : 0.071 + 0.002 * under, rim = 0.080 + 0.003 * under;
    if (y < 0.034) return { long: 0.017, wide: 0.5, rise: 0.0035, way: V.add([0, -0.4, 0], [n[0] * 0.2, 0, n[2] >= 0 ? 1 : -1]), kind: 4, color: PALE, tone: 0.5 };
    if (y < 0.115 && z > -0.045) return { long: 0.040, wide: 0.5, rise: 0.0085, way: [0, -1, 0.05], kind: 1, color: PALE, tone: 0.25 };
    // (The bottom of the crease under its chin is drawn out many times over as its head goes right round: as many more there.)
    if (z > 0.040 && X < 0.092 && y > 0.390 && y < 0.420 && d > 0.066) return { long: 0.044, close: 0.2, wide: 0.5, rise: 0.0060, way: [x * 2, -1, 0.1], kind: 1, color: X < 0.044 && y > 0.395 ? WHITE : PALE, tone: 0.15 };
    if (face && d < disc) {
        if (d < 0.0105) return null;
        const mid = X < 0.0125, bill = Math.hypot(X, (y - 0.452) * 0.75);
        // Between its eyes two white bows, back to back; about its bill dark bristles.
        if (bill < 0.0045 && z > 0.05) return null;
        if (y < 0.468 && bill < 0.019) return { long: 0.024, wide: 0.17, rise: 0.0070, way: [x * 45 + 0.15 * s, -1, 0.5], kind: 4, color: y < 0.448 ? BLACK : [0.10, 0.09, 0.08], tone: 0.2, tip: 0.8 };
        if (ex < -0.003 && Math.abs(d - 0.0215) < 0.0062) return { long: 0.0165, wide: 0.30, rise: 0.0035, way: [ex * s, ey, 0.004], kind: 4, color: WHITE, tone: 0.8, tip: 0.7 };
        if (mid && y > 0.50) return { long: 0.014, wide: 0.4, rise: 0.002, way: [0.2 * s, 1, -0.2], kind: 5, color: GREY, tone: 0.3 };
        const u = smooth(0.015, 0.070, d); return { long: mix(0.0150, mix(0.0230 - 0.009 * under, 0.034, smooth(0.050, 0.040, X) * smooth(-0.040, -0.050, ey)), u), wide: mix(0.36, 0.42, u), rise: 0.0024, sink: 0.0015, way: [ex * s, ey, -0.1 * u], kind: 2, color: PALE, tone: 0.5, tip: 0.6 };
    }
    // (Under its chin is a crease that opens as it reaches out: many there, and long.)
    if (z > 0.0 && y < 0.425 && y > 0.365 && X < 0.085 && !(face && d < rim)) return { long: 0.044, close: 0.42, wide: 0.5, rise: 0.0060, way: [x * 2, -1, 0.1], kind: 1, color: X < 0.044 && y > 0.395 ? WHITE : PALE, tone: y > 0.395 ? 0.15 : 0.9 };
    if (z > 0.015 && y < 0.455 && y > 0.385 && X < 0.052 && !(face && d < rim)) return { long: 0.030, close: 0.6, wide: 0.45, rise: 0.0045, way: [x * 3, -1, 0.25], kind: 4, color: X < 0.044 ? WHITE : PALE, tone: 1, soft: 0.6 };
    // The dark ruff that rims its face; under it, white to either side of a black chin.
    if (face && d < rim) { const chin = ey < -0.030; return chin && X < 0.046 ? { long: 0.046, close: 0.42, soft: 0.5, free: true, wide: 0.42, rise: 0.0045, way: [x * 3, -1, 0], kind: 4, color: WHITE, tone: 1 } : { long: mix(0.0165, 0.021, smooth(0.0, -0.045, ey)), close: 0.75, soft: 0.45, free: true, wide: 0.42, rise: 0.0035 + 0.0045 * under, way: [ex * s, ey, -0.5], kind: 4, color: DARK, tone: 0.3 }; }
    const edge = y + 0.012 * Math.sin(91 * x + 37 * z) + 0.010 * Math.sin(7919 * (x + 3 * z + 5 * y)); if (edge > 0.395 && !(z > 0.03 && y < 0.43)) { const low = smooth(0.47, 0.40, y); return { long: mix(0.024, 0.042, low), wide: 0.5, rise: mix(0.0040, 0.0080, low), way: [0.4 * x, -1, z > 0 && y > 0.52 ? -1.5 : -0.9], kind: 5, color: GREY, tone: 0.5 }; }
    const front = smooth(-0.25, 0.25, n[2] + 0.35 * smooth(0.2, 0.1, y)); return front > 0.5 ? { long: mix(0.052, 0.036, smooth(0.32, 0.40, y)), wide: 0.52, rise: 0.0075, way: [0.25 * n[0], -1, -0.15], kind: 1, color: PALE, tone: smooth(0.15, 0.36, y) } : { long: 0.044, wide: 0.52, rise: 0.0065, way: [-0.1 * n[0], -1, -0.25], kind: 0, color: GREY, tone: 0.5 };
}
/** All of them: on its skin; and its wings' and its tail's, each on a bone (or two) of its own, with how far each point of those is carried to lie against its side with its wings shut. */
export function plumage(skin, arms, { apart = 0.175 } = {}) {
    const f = feathers(), F = BODY.rig.wing.feathers, one = (b) => [[1, 0, 0, 0], [b, 0, 0, 0]], col = (M, e) => [M[e], M[3 + e], M[6 + e]], big = [];
    f.grow(skin, coat, { seed: 11, apart }); f.grow(skin, loose, { seed: 23, apart: 0.40 });
    const skins = sideOf(skin); for (const [k, s] of [['+', 1], ['-', -1]]) { const g = feathers(), lies = []; F.forEach((q, i) => {
        const b = OF[`f${k}${i}`], M = STAND.M[b], b2 = q.bends ? OF[`g${k}${i}`] : b, flight = /prime|second|third/.test(q.row), under = q.row === 'under';
        g.quill({ at: AT[b], x: col(M, 0), y: col(M, 1), z: col(M, 2), side: s, long: q.long, wide: q.wide, lead: q.lead ?? 0.5, tip: q.tip, notch: q.notch ?? 0, cup: q.cup ?? 0.12, droop: q.droop ?? 0.08, twist: 0, n: flight ? 16 : 8, a: 6,
            hold: (u) => { const w = b2 === b ? 0 : smooth(TIP - 0.3, TIP + 0.4, u); return [[1 - w, w, 0, 0], [b, b2, 0, 0]]; }, kind: flight ? 3 : under ? 1 : 0, /* (soft at their rims, which is why it is not heard: its first primary a comb) */ soft: flight ? (q.row === 'prime' && q.long < 0.26 && q.lead < 0.30 ? 0.16 : 0.05) : under ? 0.75 : 0.40, color: under ? V.mix(PALE, GREY, 0.55 * q.tone) : GREY, tone: under ? q.tone : { less: 0.75, middle: 0.6, great: 0.45 }[q.row] ?? 0.4 }); lies.push({ s, rise: q.rise, over: flight || under ? 0 : 0.78 /* (its coverts lie over its great feathers from their very roots) */, M, at: AT[b], n: flight ? 16 : 8, w: 7 });
    });
    // (Small ones over its arms, where its wings' leading edges are; shut, they lie under the rest.)
    const fluff = g.grow(arms, ([x]) => (x * s < 0 ? null : { long: 0.026, free: true, wide: 0.5, rise: 0.003, way: [0, -1, -0.2], kind: 0, color: GREY, tone: 0.6 }), { seed: 5, apart: 0.24, r: 0.008 }); for (let i = 0; i < fluff; i++) lies.push({ rise: 0.004, n: 7, w: 5 });
    if (s > 0) TAIL.forEach((q, i) => { const b = OF[`t${i}`], M = STAND.M[b]; g.quill({ at: AT[b], x: col(M, 0), y: col(M, 1), z: col(M, 2), side: q.side < 0 ? 1 : -1, long: q.long, wide: 0.060, lead: 0.5, tip: 0.24, cup: 0.12, droop: 0.02, soft: 0.05, hold: () => one(b), kind: 3, color: GREY, tone: 0.3 }); });

    const it = g.done(); big.push({ ...it, drape: draped(it, lies, skins) }); }
    return { small: f.done(), big };
}
function sideOf(skin) {
    // How far out its side is, feathers and all: what a shut wing lies on.
    const S = 0.006, Y0 = -0.32, Z0 = -0.40, NY = 150, NZ = 100; let H = new Float32Array(NY * NZ); for (let v = 0; v < skin.P.length / 3; v++) { const [x, y, z] = [0, 1, 2].map((e) => skin.P[3 * v + e]); if (x < 0 || y > 0.42 || y < 0.10) continue; const j = Math.round((y - Y0) / S), i = Math.round((z - Z0) / S); H[j * NZ + i] = Math.max(H[j * NZ + i], x + 0.004); }
    for (let r = 0; r < 26; r++) { const Q = H.slice(); for (let j = 1; j < NY - 1; j++) for (let i = 1; i < NZ - 1; i++) { const a = (H[j * NZ + i - 1] + H[j * NZ + i + 1] + H[(j - 1) * NZ + i] + H[(j + 1) * NZ + i]) / 4; Q[j * NZ + i] = r < 14 ? Math.max(H[j * NZ + i], 0.94 * a) : 0.5 * H[j * NZ + i] + 0.5 * a; } H = Q; }
    const side = (y, z) => { const j = clamp((y - Y0) / S, 0, NY - 1.001), i = clamp((z - Z0) / S, 0, NZ - 1.001), a = Math.floor(j), b = Math.floor(i), u = j - a, w = i - b; return Math.max(0.026, mix(mix(H[a * NZ + b], H[a * NZ + b + 1], w), mix(H[(a + 1) * NZ + b], H[(a + 1) * NZ + b + 1], w), u)); };
    return side;
}
function draped(big, lies, side) {
    const drape = new Float32Array(8 * big.P.length / 3); let v = 0; for (const q of lies) { const from = v, w = q.w, D = []; q.s ??= Math.sign(big.P[3 * v]); q.M ??= [0, 0, 0, 0, 0, 0, 0, 0, 0]; q.at ??= [0, 0, 0]; for (let i = 0; i <= q.n; i++) for (let j = 0; j < w; j++, v++) { const p = [big.P[3 * v], big.P[3 * v + 1], big.P[3 * v + 2]], u = i / q.n, across = V.dot(V.sub(p, q.at), [q.M[0], q.M[3], q.M[6]]) * q.s; D.push([q.s * (side(p[1], p[2]) + 0.002 + q.rise * mix(u ** 0.65, 1, q.over ?? 0) + 0.12 * across) * (1 - 0.52 * smooth(0.362, 0.405, p[1])) /* (its top is in under the down of its neck, which leaves it bare as it reaches aside otherwise) */, p[1], p[2]]); }
        for (let i = 0; i <= q.n; i++) for (let j = 0; j < w; j++) { const at = (a, b) => D[clamp(a, 0, q.n) * w + clamp(b, 0, w - 1)], o = from + i * w + j, n = V.unit(V.cross(V.sub(at(i + 1, j), at(i - 1, j)), V.sub(at(i, j + 1), at(i, j - 1)))), c = at(i, j); drape.set([c[0] - big.P[3 * o], c[1] - big.P[3 * o + 1], c[2] - big.P[3 * o + 2], 1, ...n, 0], 8 * o); } }
    return drape;
}

// ── What is bare of it: its bill and its claws ───────────────────────────────
/** A horn drawn through rows of [x, y, z, half across, half high]: { P, N, U, W, B, I }, uv.x along it. */
function horns(list, S = 14) {
    const o = { P: [], N: [], U: [], W: [], B: [], I: [] };
    for (const { rows, bone, kind } of list) {
        const n = 20, from = o.P.length / 3, R = Array.from({ length: n + 1 }, (_, k) => { const f = k / n * (rows.length - 1), i = Math.min(rows.length - 2, Math.floor(f)), t = f - i, [a, b, c, d] = [-1, 0, 1, 2].map((e) => rows[clamp(i + e, 0, rows.length - 1)]); return b.map((v, j) => v + 0.5 * t * (c[j] - a[j] + t * (2 * a[j] - 5 * v + 4 * c[j] - d[j] + t * (3 * (v - c[j]) + d[j] - a[j])))); });
        for (let i = 0; i <= n; i++) { const p = R[i], t = V.unit(V.sub(R[Math.min(n, i + 1)], R[Math.max(0, i - 1)])), x = V.unit(V.cross(Math.abs(t[0]) > 0.9 ? [0, 1, 0] : [1, 0, 0], t)), y = V.cross(t, x); for (let j = 0; j <= S; j++) { const a = j / S * 2 * Math.PI, d = V.add(V.mul(y, Math.cos(a) * Math.max(1e-4, p[3])), V.mul(x, Math.sin(a) * Math.max(1e-4, p[4]))); o.P.push(...V.add(p, d)); o.N.push(...V.unit(V.add(V.mul(y, Math.cos(a) / Math.max(1e-4, p[3])), V.mul(x, Math.sin(a) / Math.max(1e-4, p[4]))))); o.U.push(kind + 0.98 * i / n, j / S); o.W.push(1, 0, 0, 0); o.B.push(bone, 0, 0, 0); if (i < n && j < S) { const q = from + i * (S + 1) + j; o.I.push(q, q + 1, q + S + 1, q + 1, q + S + 2, q + S + 1); } } }
    }
    return { P: new Float32Array(o.P), N: new Float32Array(o.N), U: new Float32Array(o.U), W: new Float32Array(o.W), B: new Uint32Array(o.B), I: new Uint32Array(o.I) };
}
export function hardOf() {
    const L = [{ bone: OF.head, kind: 0, rows: [[0, 0.4690, 0.0700, 0.0056, 0.0050], [0, 0.4650, 0.0780, 0.0056, 0.0060], [0, 0.4580, 0.0830, 0.0046, 0.0058], [0, 0.4510, 0.0835, 0.0032, 0.0042], [0, 0.4450, 0.0812, 0.0016, 0.0024], [0, 0.4412, 0.0785, 0.0003, 0.0004]] }, { bone: OF.jaw, kind: 0, rows: [[0, 0.4570, 0.0720, 0.0046, 0.0032], [0, 0.4520, 0.0790, 0.0036, 0.0028], [0, 0.4475, 0.0812, 0.0009, 0.0009]] }];
    for (const k of ['+', '-']) BODY.rig.toes.forEach((g, i) => { const b = OF[`nail${k}${i}`], M = STAND.M[b], w = g.back ? -1 : 1, z = V.mul([M[2], M[5], M[8]], w), at = V.add(AT[b], V.mul(z, g.long * 0.34)), y = [M[1], M[4], M[7]], go = (a, h) => V.add(at, V.add(V.mul(z, a), V.mul(y, h))); L.push({ bone: b, kind: 2, rows: [[...go(-0.004, 0.001), 0.0042, 0.0046], [...go(0.006, 0.0025), 0.0036, 0.0042], [...go(0.015, -0.0005), 0.0022, 0.0028], [...go(0.0205, -0.0085), 0.0003, 0.0003]] }); });
    return horns(L);
}
