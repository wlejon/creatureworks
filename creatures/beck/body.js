// Beck, that beckons: as tall as a child of ten, eight kilos, and nearly all of that height is leg and neck. A soft tapered face with no bill to it, forelimbs that are two fans,
// and behind it a train of plumes longer than it is high, each with a lamp at its end. It wades where the water is a finger deep. It stands on y = 0, its face to +z.
// Made with its arms held straight out and its fans open; how it carries them is motion.js's.
import { V, clamp, drawn, smooth } from '../../bodies/vec.js';
import { evened, neighbours, normalsOf, taubin } from '../../bodies/hide.js';
import { feathers } from '../../bodies/feathers.js';
import { making } from '../../bodies/plain.js';

const mix = (a, b, t) => a + (b - a) * t;
export const NECK = [[0, 1.000, 0.140], [0, 1.040, 0.190], [0, 1.095, 0.222], [0, 1.160, 0.228], [0, 1.228, 0.213], [0, 1.298, 0.196], [0, 1.368, 0.190], [0, 1.434, 0.200], [0, 1.488, 0.222], [0, 1.520, 0.250]];
export const EYE = { at: [0.0310, 1.5440, 0.2905], way: V.unit([0.87, 0.10, 0.48]), r: 0.0150 };
export const HIP = [0.060, 0.885, -0.020], KNEE = [0.070, 0.768, 0.078], HOCK = [0.060, 0.375, -0.075], FOOT = [0.055, 0.020, 0.000], TOES = [{ turn: 0, long: 0.105 }, { turn: 30, long: 0.088 }, { turn: -32, long: 0.086 }, { turn: 180, long: 0.046 }];
export const SHOULDER = [0.070, 0.985, 0.095], ELBOW = [0.250, 0.985, 0.070], WRIST = [0.465, 0.985, 0.092], TIP = [0.600, 0.985, 0.078];

// ── Its bones ────────────────────────────────────────────────────────────────
const BONES = [['pelvis', [0, 0.905, -0.070], null], ['chest', [0, 0.950, 0.060], 'pelvis'], ...NECK.slice(0, -1).map((p, i) => [`neck${i}`, p, i ? `neck${i - 1}` : 'chest']), ['head', NECK.at(-1), `neck${NECK.length - 2}`]];
/** Its fans' quills: where each is on its arm, which way it lies with the fan open, how long. From its elbow out. */
export const QUILLS = Array.from({ length: 17 }, (_, i) => { const u = i / 16, hand = i >= 9, k = hand ? (i - 9 + 0.35) / 7.35 : i / 9, at = hand ? V.mix(WRIST, TIP, k) : V.mix(ELBOW, WRIST, k), a = mix(-0.12, 1.42, u ** 1.25); return { u, on: hand ? 'hand' : 'arm', at: V.add(at, [0, -0.004, -0.004]), way: [Math.sin(a), 0, -Math.cos(a)], long: mix(0.380, 0.640, Math.sin(Math.PI * (0.06 + 0.60 * u)) ** 1.3) * (i === 16 ? 0.93 : 1) }; });
for (const [k, s] of [['+', 1], ['-', -1]]) {
    const at = ([x, y, z]) => [x * s, y, z];
    BONES.push([`thigh${k}`, at(HIP), 'pelvis'], [`shin${k}`, at(KNEE), `thigh${k}`], [`shank${k}`, at(HOCK), `shin${k}`], [`foot${k}`, at(FOOT), `shank${k}`]); TOES.forEach((_, i) => BONES.push([`toe${k}${i}`, at(FOOT), `foot${k}`]));
    BONES.push([`upper${k}`, at(SHOULDER), 'chest'], [`arm${k}`, at(ELBOW), `upper${k}`], [`hand${k}`, at(WRIST), `arm${k}`]); QUILLS.forEach((q, i) => BONES.push([`f${k}${i}`, at(q.at), `${q.on}${k}`])); for (const n of ['lid', 'under']) BONES.push([n + k, at(EYE.at), 'head']);
}
export const NAMES = BONES.map(([n]) => n), OF = Object.fromEntries(NAMES.map((n, i) => [n, i])), AT = BONES.map(([, p]) => p), UP = BONES.map(([, , u]) => (u ? OF[u] : -1));

/** What trails from it: single plumes, each a chain. root, in what it is held by as made; turn: how far round from straight up it leans, to its left (rad). */
const plume = (name, bone, root, long, more = {}) => ({ name, bone, rays: [{ long }], root, K: 26, ...more });
export const PLUMES = [
    ...Array.from({ length: 13 }, (_, i) => { const q = i - 6; return plume(`train ${i}`, 'pelvis', [0.0075 * q, 0.915 - 0.0011 * q * q, -0.190], 1.92 - 0.0095 * q * q - (i % 2) * 0.16, { q: q / 6, train: true, K: 34 }); }),
    ...Array.from({ length: 7 }, (_, i) => plume(`crest ${i}`, 'head', [0, 1.573 - 0.0009 * i * i, 0.268 - 0.0105 * i], 0.205 - 0.012 * Math.abs(i - 2), { q: i / 6, crest: true, K: 12 })),
    ...[1, -1].map((s) => plume(`ear ${s}`, 'head', [0.026 * s, 1.562, 0.244], 0.265, { side: s, ear: true, K: 14 })),
];

// ── Its flesh ────────────────────────────────────────────────────────────────
export function parts() {
    const L = [], put = (bone, a, b, ra, rb, more = {}) => L.push({ a, b, ra, rb, bone: OF[bone], ...more }), both = (bone, a, b, ra, rb, more) => { for (const s of [1, -1]) put(bone + (s > 0 ? '+' : '-'), [a[0] * s, a[1], a[2]], [b[0] * s, b[1], b[2]], ra, rb, more); }, two = (bone, a, b, ra, rb, more) => { for (const s of [1, -1]) put(bone, [a[0] * s, a[1], a[2]], [b[0] * s, b[1], b[2]], ra, rb, more); };
    // Its trunk: a keel of a breast, narrow, drawn out behind to where its train is rooted.
    const T = { melt: 0.035, run: 1 }; put('pelvis', [0, 0.912, -0.205], [0, 0.905, -0.130], 0.026, 0.056, { flat: 1.15, ...T }); put('pelvis', [0, 0.905, -0.130], [0, 0.905, -0.040], 0.056, 0.082, { flat: 0.98, ...T }); put('chest', [0, 0.905, -0.040], [0, 0.935, 0.060], 0.082, 0.092, { flat: 0.92, ...T }); put('chest', [0, 0.935, 0.060], [0, 0.985, 0.120], 0.090, 0.066, { flat: 0.90, ...T });
    const wide = [0.054, 0.043, 0.035, 0.030, 0.0265, 0.0240, 0.0228, 0.0228, 0.0255, 0.0310]; for (let i = 0; i + 1 < NECK.length; i++) put(`neck${i}`, NECK[i], NECK[i + 1], wide[i], wide[i + 1], { melt: 0.022, run: 1 });
    // Its head: round behind, a brow over each eye, cheeks, and a muzzle as soft as a foal's that tapers to its lips.
    put('head', [0, 1.534, 0.248], [0, 1.541, 0.276], 0.0375, 0.0365, { flat: 0.96, melt: 0.016 }); put('head', [0, 1.536, 0.285], [0, 1.510, 0.352], 0.0290, 0.0170, { flat: 0.92, melt: 0.018 }); put('head', [0, 1.510, 0.352], [0, 1.499, 0.386], 0.0170, 0.0105, { flat: 1.02, melt: 0.012 }); two('head', [0.0160, 1.5230, 0.272], [0.0120, 1.5080, 0.318], 0.0200, 0.0130, { melt: 0.014 });
    two('head', [0.0250, 1.5610, 0.274], [0.0190, 1.5530, 0.312], 0.0100, 0.0072, { melt: 0.012 }); for (const s of [1, -1]) { const e = [EYE.at[0] * s, EYE.at[1], EYE.at[2]], w = [EYE.way[0] * s, EYE.way[1], EYE.way[2]]; put('head', V.add(e, V.mul(w, 0.0105)), V.add(e, V.mul(w, 0.0110)), 0.0125, 0.0125, { cut: true, melt: 0.006 }); }
    both('thigh', [HIP[0] - 0.012, HIP[1] + 0.005, HIP[2]], [KNEE[0] - 0.004, KNEE[1], KNEE[2]], 0.066, 0.044, { flat: 0.80, mid: 0.058, melt: 0.034 }); both('shin', KNEE, HOCK, 0.0400, 0.0120, { mid: 0.0235, melt: 0.024 }); both('shank', HOCK, FOOT, 0.0135, 0.0085, { mid: 0.0088, melt: 0.008 });
    for (const [k, s] of [['+', 1], ['-', -1]]) TOES.forEach((g, i) => { const a = g.turn * Math.PI / 180, d = [Math.sin(a) * s, 0, Math.cos(a)], f = [FOOT[0] * s, FOOT[1], FOOT[2]], mid = V.add(f, V.add(V.mul(d, 0.5 * g.long), [0, -0.0100, 0])), end = V.add(f, V.add(V.mul(d, g.long), [0, -0.0150, 0])); put(`toe${k}${i}`, f, mid, 0.0082, 0.0064, { melt: 0.004 }); put(`toe${k}${i}`, mid, end, 0.0064, 0.0036, { melt: 0.004 }); });
    both('upper', [SHOULDER[0] - 0.02, SHOULDER[1] - 0.01, SHOULDER[2]], ELBOW, 0.034, 0.0155, { melt: 0.022, arm: true }); both('arm', ELBOW, WRIST, 0.0160, 0.0105, { melt: 0.008, arm: true }); both('hand', WRIST, TIP, 0.0105, 0.0045, { melt: 0.006, arm: true });
    return L;
}
/** Its plain skin: { P, N, I, W, B }. */
export function skinOf(cell = 0.0050) {
    const made = bro.creature.flesh(parts(), { cell, melt: 0.012, share: 0.034, parents: UP }), P = Float32Array.from(made.positions), I = Uint32Array.from(made.indices), n = P.length / 3, near = neighbours(I, n), b = made.bones, name = (v) => NAMES[b[4 * v]];
    const N = normalsOf(P, I); taubin(P, near, (v) => (/^(toe|head)/.test(name(v)) ? 0.5 : 1), 6); normalsOf(P, I, N);
    const { W, B } = evened(made.weights, b, NAMES.length, near, (v) => { const k = name(v); return /^head/.test(k) ? 2 : /^neck/.test(k) ? 18 : /^(toe|foot)/.test(k) ? 3 : /^shank/.test(k) ? 5 : /^(shin|thigh)/.test(k) ? 14 : /^upper/.test(k) ? 14 : 10; });
    return { P, N, I, W, B };
}
export const make = making({ names: NAMES, at: AT, up: UP, skinOf, parts });

// ── What it is covered in ────────────────────────────────────────────────────
const NIGHT = [0.016, 0.040, 0.052], EMBER = [0.520, 0.170, 0.050], CREAM = [0.560, 0.440, 0.330], SOOT = [0.012, 0.012, 0.016], SAND = [0.330, 0.190, 0.110], PLUM = [0.120, 0.036, 0.040], SMOKE = [0.036, 0.034, 0.046];
const blend = (a, b, t) => V.mix(a, b, clamp(t));
/** How far its covering reaches down its leg: to a hand over its hock, ending unevenly. */
const bareAt = 0.475;
/** Kinds: 0 its back, 1 its breast, 2 its face, 3 a quill, 4 its thighs, 5 its neck. */
export function coat(p, n) {
    const [x, y, z] = p, X = Math.abs(x), s = Math.sign(x) || 1;
    if (y > 1.488 - 0.55 * clamp(z - 0.225, 0, 0.09)) { // its head: short, close, lying back from its lips; none about its eyes and on its nose
        const e = V.sub([X, y, z], EYE.at), d = V.len(e), nose = V.len(V.sub(p, [0, 1.497, 0.392])); if (d < 0.0152 || nose < 0.0135) return null;
        const u = smooth(0.39, 0.29, z), top = smooth(1.535, 1.565, y), mask = smooth(0.020, 0.012, Math.abs(y - 1.540 + 0.24 * (z - 0.29)) + 0.4 * smooth(0.30, 0.36, z) * 0.02) * smooth(0.230, 0.262, z);
        return { long: mix(0.0085, 0.0190, u), wide: 0.42, rise: 0.0014 + 0.0012 * u, sink: 0.001, way: [0.35 * x / 0.03, -0.15 + 0.5 * top, -1], kind: 2, color: blend(blend(CREAM, NIGHT, Math.max(top, smooth(0.252, 0.222, z + 0.25 * (y - 1.51)))), SOOT, mask), tone: 0.6, soft: 0.55 };
    }
    const neck = y > 1.02 && z > 0.10 && X < 0.075; if (neck) { const up = smooth(1.02, 1.48, y), front = smooth(-0.3, 0.55, n[2]); // (Its throat is pale in a stripe that narrows, and runs into the ember of its breast.)
        const stripe = smooth(mix(0.35, 0.10, up), mix(0.85, 0.75, up), n[2] - 0.8 * Math.min(0, n[1]) * up); return { long: mix(0.060, 0.030, up), wide: 0.36, rise: mix(0.0085, 0.0040, up), way: [0.15 * n[0], -1, -0.25], kind: 5, color: blend(NIGHT, blend(EMBER, CREAM, smooth(0.30, 0.95, up)), stripe), tone: up, soft: 0.8 }; }
    if (X > 0.055 && y > 0.945 && (X > 0.115 || n[1] > 0.6)) return { long: 0.040, wide: 0.45, rise: 0.0045, way: [0.65 * s, 0, -1], kind: 0, color: NIGHT, tone: 0.8, soft: 0.35 };
    if (X > 0.022 && y < 0.80) { const end = bareAt + 0.018 * Math.sin(p[2] * 210 + 5 * s); if (y < end) return null; const low = smooth(0.62, bareAt, y); return { long: mix(0.062, 0.022, low), wide: 0.38, rise: mix(0.0100, 0.0024, low), way: [0, -1, -0.20], kind: 4, color: blend(blend(PLUM, SMOKE, smooth(0.80, 0.62, y)), SAND, low * low), tone: 0.5, soft: 0.95 }; }
    const under = smooth(0.30, -0.45, n[1]) * smooth(-0.20, -0.02, z), front = Math.max(under, smooth(0.35, 0.8, n[2]) * smooth(0, 0.08, z));
    // (Ember at its breast, that smoulders out to plum under it.)
    return { long: mix(0.062, 0.056, front), wide: 0.44, rise: mix(0.0068, 0.0110, front), way: [0.1 * n[0], -0.35 - 0.5 * front, -1], kind: front > 0.5 ? 1 : 0, color: blend(NIGHT, blend(PLUM, EMBER, smooth(0.885, 0.985, y)), front),tone: smooth(-0.2, 0.15, z), soft: mix(0.40, 0.85, front) };
}
/** Everything that grows on it, and its fans: { small, fans: [left, right] }. */
export function plumage(skin, { apart = 0.20 } = {}) {
    const f = feathers(); f.grow(skin, coat, { seed: 23, apart });
    const fans = [1, -1].map((s) => { const g = feathers(), k = s > 0 ? '+' : '-', far = ([x, y, z]) => [x * s, y, z];
        const put = (q, i, more) => { const z = V.mul(far(q.way), -1), y = [0, 1, 0], x = V.cross(y, z), b = OF[`f${k}${i}`]; g.quill({ at: V.add(far(q.at), [0, more.up ?? 0, 0]), x, y, z, side: s, long: q.long, wide: 0.098, lead: 0.42, tip: 0.26, point: 2.0, cup: 0.10, droop: 0.03, n: 16, a: 6, hold: () => [[1, 0, 0, 0], [b, 0, 0, 0]], kind: 3, color: EMBER, tone: q.u, ...more }); };
        QUILLS.forEach((q, i) => put(q, i, { up: 0.0012 * i })); QUILLS.forEach((q, i) => put(q, i, { up: 0.012 + 0.0008 * i, long: 0.40 * q.long, wide: 0.060, color: NIGHT, kind: 0, tone: 0.5, soft: 0.2, tip: 0.5, n: 9 })); QUILLS.forEach((q, i) => put(q, i, { up: 0.018 + 0.0006 * i, long: 0.22 * q.long, wide: 0.050, color: NIGHT, kind: 0, tone: 0.8, soft: 0.35, tip: 0.55, n: 8 })); QUILLS.forEach((q, i) => put(q, i, { up: -0.010, long: 0.30 * q.long, wide: 0.056, color: CREAM, kind: 1, tone: 0.4, soft: 0.3, tip: 0.5, cup: 0, droop: -0.03, n: 8 }));
        return g.done(); });
    return { small: f.done(), fans };
}
/** What is hard on it: a claw at each toe's end, as spindles. */
export function hard() {
    const o = { P: [], N: [], U: [], W: [], B: [], I: [] }, S = 10;
    for (const [k, s] of [['+', 1], ['-', -1]]) TOES.forEach((g, i) => { const a = g.turn * Math.PI / 180, d = [Math.sin(a) * s, 0, Math.cos(a)], at = V.add([FOOT[0] * s, 0.0055, FOOT[2]], V.mul(d, g.long - 0.004)), rows = drawn([[...at, 0.0036], [...V.add(at, V.add(V.mul(d, 0.007), [0, 0.0012, 0])), 0.0030], [...V.add(at, V.add(V.mul(d, 0.014), [0, -0.0018, 0])), 0.0016], [...V.add(at, V.add(V.mul(d, 0.018), [0, -0.0050, 0])), 0.0002]], 9), side = V.cross([0, 1, 0], d), from = o.P.length / 3;
        rows.forEach(([x, y, z, r], q) => { for (let j = 0; j <= S; j++) { const b = 2 * Math.PI * j / S, w = V.add(V.mul(side, Math.cos(b)), [0, Math.sin(b), 0]); o.P.push(...V.add([x, y, z], V.mul(w, r))); o.N.push(...w); o.U.push(q / 9, 0); o.W.push(1, 0, 0, 0); o.B.push(OF[`toe${k}${i}`], 0, 0, 0); if (q < rows.length - 1 && j < S) { const e = from + q * (S + 1) + j; o.I.push(e, e + 1, e + S + 1, e + 1, e + S + 2, e + S + 1); } } }); });
    return { P: new Float32Array(o.P), N: new Float32Array(o.N), U: new Float32Array(o.U), W: new Float32Array(o.W), B: new Uint32Array(o.B), I: new Uint32Array(o.I) };
}
