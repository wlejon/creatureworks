// The chameleon hunts, and is pleased, and is seen to be. One act, worked out whole at 120 a second: bake() -> its bones' matrices and what goes with them.
// It rocks on its feet two or three times before each step, as a leaf does in the wind; then a hand and the foot across from it let go, feel for the
// bough and close round it. Each eye is busy by itself. A fly settles ahead: one eye stays on it, a hand left in the air; the other eye comes round,
// and both are on it. It leans out from its hind feet and its tail, opens, and has it (that is seen slowed, some twelve times). It chews with its eyes
// shut, and is so pleased that its colours come up, nose to tail. Then the next fly settles, on the end of its own nose.
import { V, about, clamp, euler, facing, keys, mul, random, rx, ry, rz, smooth, swing, turn } from '../../bodies/vec.js';
import { gripper, limb } from '../../motion/grip.js';
import { AT, EYE, LEG, OF, TAIL, TAIL_LONG, UP, shutting, tailJoint, tailWide } from './body.js';
/** What its act is worked out from: when one of them changes it is worked out again. */
export const FROM = ['creatures/chameleon/motion.js', 'creatures/chameleon/body.js', 'motion/grip.js', 'bodies/vec.js'];
export const LONG = 37.4, RATE = 120;

// ── The bough ────────────────────────────────────────────────────────────────
/** The middle of the bough at z, and how thick it is there. */
export const bough = (z) => [0.055 * Math.sin(0.9 * z + 0.6) - 0.031, 0.075 * Math.sin(0.75 * z - 0.2) + 0.022 * Math.sin(2.3 * z + 1), z], thick = (z) => 0.0400 + 0.0016 * Math.sin(5.1 * z) + 0.0010 * Math.sin(11.7 * z + 2);
const along = (z) => V.unit(V.sub(bough(z + 0.01), bough(z - 0.01))), lies = (z) => facing(along(z));

// ── When ─────────────────────────────────────────────────────────────────────
const FIRE = 21.20, REACH = 0.62, HOLD = 0.34, BACK = 1.30, IN = FIRE + REACH + HOLD + BACK;
/** The first fly comes and settles, and each eye finds it; it lets fly, and has it in; the second comes, and settles on its nose. */
export const TIMES = { COMES: 8.7, SITS: 10.2, ONE: 10.55, BOTH: 12.05, FIRE, HIT: FIRE + REACH, OFF: FIRE + REACH + HOLD, IN, COMES2: 32.4, SITS2: 34.15, ONE2: 34.45, BOTH2: 35.15 };
/** When it bites, and when it swallows. */
export const BITES = [24.35, 24.92, 25.50, 26.10, 26.72], SWALLOWS = 27.55;

// ── Its feet ─────────────────────────────────────────────────────────────────
/** Its steps: a hand, then the foot across from it. [when it begins to open, when it is closed again, how far on it goes, [while it is held out]]. */
export const STEPS = {
    FL: [[0.95, 2.35, 0.20], [6.15, 7.95, 0.20], [14.75, 16.25, 0.25]], HR: [[1.30, 2.70, 0.20], [6.75, 8.20, 0.235], [28.8, 30.25, 0.21]],
    FR: [[3.95, 5.35, 0.20], [9.15, 14.60, 0.22, [10.68, 13.73]]], HL: [[4.30, 5.70, 0.20], [9.50, 10.95, 0.24]],
};
const FIRST = { FL: -0.05, HR: -0.05, FR: 0.05, HL: 0.05 }, LEGS = ['HL', 'FL', 'HR', 'FR'].map((name) => ({ name, side: name[1] === 'L' ? 1 : -1, fore: name[0] === 'F', z: LEG[name[0]][3][2] }));
/** Where along the bough a foot has hold, how far off it is, how open, how far out to its own side: { on, up, open, wide, tilt }. */
function hand(leg, t) {
    let on = FIRST[leg.name]; for (const [a, b, far, held] of STEPS[leg.name]) {
        if (t >= b) { on += far; continue; } if (t <= a) break;
        // (While it is held out its own time stands still.)
        const s = held ? (t < held[0] ? t - a : t < held[1] ? held[0] - a : t - a - (held[1] - held[0])) : t - a, T = b - a - (held ? held[1] - held[0] : 0), air = smooth(0.14, 0.50, s) * (1 - smooth(T - 0.52, T - 0.17, s));
        // (It opens, and only then lifts; goes out past where it will take hold, dips and dips again to find the bough, comes back to it, and closes.)
        const feels = smooth(0.42, 0.62, s) * (1 - smooth(T - 0.48, T - 0.30, s)), dips = 0.5 - 0.5 * Math.cos(2 * Math.PI * (held ? 0.85 : 1.9) * (t - a - 0.45)), e = 1.10 * smooth(0.30, 0.70 * T, s) - 0.10 * smooth(0.70 * T, T - 0.16, s) + 0.05 * feels * Math.sin(5.1 * (t - a));
        return { on: on + far * e, up: (leg.fore ? 0.084 : 0.072) * air + 0.022 * air * Math.sin(Math.PI * clamp(e)) - 0.026 * feels * dips, open: smooth(0, 0.20, s) * (1 - smooth(T - 0.26, T, s)) * (1 - 0.15 * feels * dips), wide: 0.058 * air * (1 - 0.6 * smooth(0.75, 1, e)) + (leg.fore ? 0.080 : 0.062) * air * Math.sin(Math.PI * clamp(e)) /* (by the one that stands there) */ + 0.012 * feels * Math.sin(3.7 * (t - a)), tilt: 0.42 * smooth(0.14, 0.34, s) * (1 - smooth(0.42, 0.75, s)) - 0.22 * feels, air, by: air * smooth(0, 0.25, e) * (1 - smooth(0.70, 0.95, e)) };
    }
    return { on, up: 0, open: 0, wide: 0, tilt: 0, air: 0, by: 0 };
}
// ── Its way ──────────────────────────────────────────────────────────────────
/** How far along it is: where its feet are, taken together, a little late and evened. */
const ways = (() => { const n = Math.ceil((LONG + 2) * 60), raw = Float64Array.from({ length: n }, (_, i) => LEGS.reduce((s, l) => s + hand(l, i / 60 - 1).on, 0) / 4), a = raw.slice(), b = raw.slice(); for (let r = 0; r < 3; r++) { for (let i = 0; i < n; i++) { let s = 0; for (let k = -14; k <= 14; k++) s += a[clamp(i + k, 0, n - 1)]; b[i] = s / 29; } a.set(b); } return a; })();
const way = (t) => { const f = clamp((t + 1) * 60, 0, ways.length - 1.001), i = Math.floor(f); return ways[i] + (ways[i + 1] - ways[i]) * (f - i); };
/** How much it rocks: most between two steps, less as a foot is out, dying away as it takes aim. */
const rocks = keys([0, 0.9], [0.9, 1], [1.5, 0.35], [2.3, 0.4], [2.7, 1], [3.9, 1], [4.5, 0.35], [5.3, 0.4], [5.7, 1], [6.2, 1], [6.8, 0.4], [7.9, 0.45], [8.3, 1], [9.1, 0.9], [9.7, 0.35], [10.5, 0.14], [13.0, 0.10], [14.6, 0.40], [16.3, 0.34], [18, 0.10], [20.6, 0.07], [21, 0], [24, 0], [25, 0.10], [28.2, 0.12], [29.2, 0.35], [31, 0.15], [34, 0.08], [LONG, 0.04]);
const beat = (t) => 2 * Math.PI * (1.28 * t + 0.10 * Math.sin(0.9 * t)), rock = (t) => rocks(t) * (Math.sin(beat(t)) + 0.22 * Math.sin(2 * beat(t) + 0.8)), rolls = (t) => rocks(t) * Math.sin(0.5 * beat(t) + 0.6);
const lean = keys([0, 0], [15.4, 0], [18.3, 0.100], [FIRE - 0.35, 0.104], [FIRE - 0.04, 0.092], [FIRE + 0.12, 0.110], [FIRE + 0.5, 0.100], [IN - 0.1, 0.102], [IN + 0.35, 0.092], [27.9, 0.085], [30.2, 0.0], [LONG, 0.0]), tall = keys([0, 0], [9.6, 0.004], [13, 0.008], [15.6, -0.004], [18.2, 0.002], [IN, 0.002], [27.8, 0.0], [30.6, 0.024], [LONG, 0.018]);
const nod = keys([0, 0.03], [2.0, -0.04], [3.6, 0.05], [5.5, 0.0], [8.6, 0.05], [10.6, 0.02], [11.4, 0.0], [12.6, 0.03], [15, -0.02], [18, 0.02], [FIRE - 0.1, 0.03], [FIRE + 0.12, -0.03], [FIRE + 0.7, 0.0], [IN - 0.08, 0.01], [IN + 0.18, 0.07], [24.2, 0.02], [27.2, -0.02], [27.7, -0.12], [28.4, -0.02], [30.4, -0.14], [33.2, -0.10], [34.12, -0.06], [34.20, -0.02], [34.6, -0.05], [LONG, -0.05]);
const look = keys([0, 0.03], [1.8, 0.14], [3.6, -0.10], [5.4, 0.08], [8.4, 0.16], [9.8, 0.20], [10.7, 0.14], [12.2, 0.05], [13.2, 0.0], [23.9, 0], [25.4, 0.05], [27.4, 0.03], [29.4, 0.10], [32.5, 0.14], [33.2, 0.12], [34.6, 0.16], [LONG, 0.16]), cock = keys([0, 0], [10.4, 0], [11.0, 0.05], [12.1, 0.05], [12.6, 0], [28, 0], [30, 0.03], [34.6, 0.02], [35.7, 0.09], [LONG, 0.09]);
const jaw = (t) => { let a = 0.10 * smooth(18.5, 19.5, t) + 0.09 * smooth(19.75, 20.5, t) + 0.17 * smooth(FIRE - 0.30, FIRE - 0.03, t); a *= 1 - smooth(IN - 0.10, IN + 0.14, t); BITES.forEach((b, i) => { a += (0.20 - 0.022 * i) * Math.exp(-(((t - b) / 0.15) ** 2)) * smooth(IN + 0.1, IN + 0.3, t); }); return a + 0.035 * Math.exp(-(((t - SWALLOWS - 0.45) / 0.3) ** 2)) + 0.075 * smooth(36.1, 36.9, t); };
const swallow = (t) => 0.7 * smooth(19.7, 20.8, t) * (1 - smooth(FIRE, FIRE + 0.3, t)) + 0.9 * Math.exp(-(((t - SWALLOWS) / 0.24) ** 2)) + 0.4 * BITES.reduce((s, b) => s + Math.exp(-(((t - b - 0.22) / 0.13) ** 2)), 0);
/** Its head goes up a little as its jaw goes down, and is thrown forward to work the fly back. */
const chews = (t) => BITES.reduce((s, b, i) => s - (0.055 - 0.005 * i) * Math.exp(-(((t - b) / 0.17) ** 2)) + 0.030 * Math.exp(-(((t - b - 0.24) / 0.13) ** 2)), 0);
/** How far its colours have come up: from its nose (0) to past its tail (1.2). */
export const shown = keys([0, -0.1], [28.2, -0.1], [28.9, 0.08], [31.6, 1.20], [LONG, 1.20]);
/** Its breath: slow; held while it takes aim and while time is slowed; deeper once it has eaten, its throat and sides swelling as it shows itself. */
const breathes = keys([0, 0.8], [16, 0.8], [18.5, 0.6], [20.8, 0.5], [21.2, 0.15], [23.4, 0.15], [24.4, 0.7], [27.5, 0.8], [28.6, 1.3], [LONG, 1.1]), swells = keys([0, 0], [28.3, 0], [30.6, 1], [33.6, 0.8], [LONG, 0.7]);

// ── Its eyes ─────────────────────────────────────────────────────────────────
// Each by itself: [t, how far ahead it is turned (rad, + forward), how far up]. They jump, and rest between; a small jump follows many a great one.
const wander = (seed, from, to, slow = 1) => { const r = random(seed), out = []; let far = true, ahead = 0.1, up = 0.1; for (let t = from; t < to; t += slow * (far ? 0.20 + 0.35 * r() : 0.40 + 0.75 * r())) { far = out.length ? r() < 0.68 : true; ahead = clamp(far ? -0.50 + 1.35 * r() : ahead + 0.24 * (r() - 0.5), -0.55, 0.85); up = clamp(far ? -0.22 + 0.64 * r() : up + 0.2 * (r() - 0.5), -0.22, 0.42); out.push([t, ahead, up]); } return out; };
// (Turned far ahead, an eye looks up a little: level, the rim of its lid would go down behind its lip.)
const GAZE = {
    L: [...wander(5, 0, TIMES.ONE - 0.1), [TIMES.ONE, 0.86, 0.12], [TIMES.ONE + 0.32, 0.98, 0.10], [13.0, 1.00, 0.08], [28.05, 0.35, 0.10], ...wander(12, 28.7, 32.3, 1.3), [32.5, 0.55, 0.42], [32.95, 0.10, 0.38], [33.4, 0.60, 0.40], [33.85, 0.85, 0.30], [TIMES.ONE2, 1.00, 0.13]],
    R: [...wander(8, 0, TIMES.BOTH - 0.25), [TIMES.BOTH, 0.80, 0.16], [TIMES.BOTH + 0.28, 1.00, 0.08], [28.45, 0.1, 0.2], ...wander(31, 28.9, TIMES.BOTH2 - 0.3, 1.2), [TIMES.BOTH2, 1.00, 0.13]],
};
const gaze = (K, t, k) => { let i = 0; while (i + 1 < K.length && K[i + 1][0] <= t) i++; const u = smooth(0, 0.10, t - K[i][0]), a = K[Math.max(0, i - 1)][k]; return a + (K[i][k] - a) * u + (k === 1 ? 0.018 * Math.sin(3.1 * t + K.length) : 0.013 * Math.sin(2.3 * t)); };
/** How far an eye is shut: a blink now and then, each its own; both as it has it in its mouth, and all through its meal, screwed up at each bite. */
const lids = (side, t) => {
    let s = 0; for (const [b, w, h] of side > 0 ? [[2.75, 0.10, 1], [7.2, 0.10, 1], [11.35, 0.10, 1], [31.2, 0.12, 1], [36.0, 0.13, 1]] : [[1.55, 0.10, 1], [5.9, 0.10, 1], [9.7, 0.10, 1], [30.3, 0.12, 1], [36.0, 0.13, 1]]) s = Math.max(s, h * Math.exp(-(((t - b) / w) ** 4)));
    return Math.max(s, 0.55 * smooth(FIRE + 0.02, FIRE + 0.25, t) * (1 - smooth(FIRE + 0.5, FIRE + 0.9, t)), (side > 0 ? 0.90 : 0.94) * smooth(IN - 0.05, IN + 0.45, t) * (1 - smooth(side > 0 ? 27.95 : 28.35, side > 0 ? 28.40 : 28.75, t)));
};
const squeezes = (t) => BITES.reduce((s, b) => Math.max(s, Math.exp(-(((t - b - 0.12) / 0.16) ** 2))), Math.exp(-(((t - SWALLOWS) / 0.25) ** 2)));

// ── Its tail ─────────────────────────────────────────────────────────────────
/** A fifth foot: a ring of it lies round the bough behind, the end of it hanging in a coil. It holds while the rest goes on, then slackens and is drawn after. [from, to, how far on] */
const DRAWN = [[2.45, 3.55, 0.10], [5.35, 6.45, 0.10], [8.05, 9.05, 0.10], [10.6, 11.7, 0.10], [29.6, 30.9, 0.05]], RING = -0.80, SPAN = 0.47;
const ring = (t) => DRAWN.reduce((s, [a, b, d]) => s + d * smooth(a + 0.1, b - 0.1, t), RING), slack = (t) => DRAWN.reduce((s, [a, b]) => Math.max(s, smooth(a - 0.15, a + 0.45, t) * (1 - smooth(b - 0.45, b + 0.15, t))), 0), grips = keys([0, 0], [15.5, 0], [18, 1], [27.8, 1], [29, 0], [LONG, 0]);
/** The line it lies along: from its root, off along `off`, up and over, once round the bough and a quarter, and down into its coil. Its span is as long wherever its hips are, so that nothing slides through the ring. */
function tailLine(root, off, t, swings, bow) {
    const Z = ring(t), loose = 0.016 * slack(t), F = lies(Z), P0 = 0.05, P1 = 2 * Math.PI + 1.15, round = (p, u) => { const q = p - P0, z = Z - 0.062 * q / (2 * Math.PI) - 0.045 * (1 - Math.exp(-q / 0.8)), r = thick(z) + 0.93 * tailWide(u) + 0.003 + loose; return V.add(bough(z), turn(F, [r * Math.sin(p), r * Math.cos(p) - 0.6 * loose, 0])); };
    const first = round(P0, 0.36), next = round(P0 + 0.06, 0.36), into = V.unit(V.sub(next, first)), line = (h) => { const a = V.add(root, V.add(V.mul(off, 0.17), [0, 0.22 * h, 0])), b = V.add(V.sub(first, V.mul(into, 0.12 + 0.5 * h)), [0, 0.45 * h, 0]), L = []; for (let i = 0; i <= 60; i++) { const u = i / 60, v = 1 - u; L.push([0, 1, 2].map((e) => v * v * v * root[e] + 3 * v * v * u * a[e] + 3 * v * u * u * b[e] + u * u * u * first[e])); } return L; }, length = (L) => { let s = 0; for (let i = 1; i < L.length; i++) s += V.len(V.sub(L[i], L[i - 1])); return s; };
    let lo = 0, hi = 0.6; for (let k = 0; k < 18; k++) { const m = (lo + hi) / 2; if (length(line(m)) < SPAN) lo = m; else hi = m; } const want = (lo + hi) / 2; bow.h ??= want; bow.v = (bow.v ?? 0) + ((want - bow.h) * 36 - 11 * (bow.v ?? 0)) / RATE; bow.h += bow.v / RATE; /* (it bows up a little late: it is heavy) */ const L = line(bow.h); let gone = length(L);
    for (let p = P0 + 0.07; p < P1; p += 0.07) { L.push(round(p, clamp(gone / TAIL_LONG))); gone += V.len(V.sub(L.at(-1), L.at(-2))); }
    // (The rest: it goes on the way it came off the bough, bent more and more, flat to whoever looks from its side.)
    let d = V.unit(V.sub(L.at(-1), L.at(-2))), q = L.at(-1); const left = TAIL_LONG - gone, n = 140; d = V.unit(V.add(d, [0.10, 0, swings[0]])); for (let i = 0; i < 1.25 * n; i++) { const u = Math.min(1, i / n), k = (4 + (42 + 8 * grips(t)) * Math.pow(u, 1.35)) * (1 + swings[1]); d = V.unit(turn(rx(-k * left / n), V.add(d, V.mul([1, 0, 0], u < 0.25 ? -0.04 * d[0] + 0.004 : 0.0010)))); q = V.add(q, V.mul(d, left / n)); L.push(q); }
    return L;
}

/** The fly: where it is, how it lies, whether its wings go. `nose`: where it is stuck, or the end of its nose, which it settles on. */
export function fly(t, nose) {
    const { COMES, SITS, HIT, OFF, COMES2, SITS2 } = TIMES, near = (at, s, k) => { const a = 4.2 * s; return { at: V.add(at, [0.42 * s * Math.sin(a + k) + 0.30 * s, 0.40 * s + 0.10 * s * Math.sin(3.3 * a), 0.45 * s * Math.cos(1.3 * a) + 0.35 * s]), yaw: a + k, beats: 1 }; };
    if (t < SITS) return t < COMES - 0.6 ? null : near(SEAT, SITS - t, 0);
    if (t < HIT) { let yaw = 0.7, z = 0; for (const [b, y, d] of [[11.0, 0.9, 0.012], [13.9, -0.8, -0.006], [16.3, 0.5, 0.010], [18.0, -0.4, -0.004]]) { const u = smooth(0, 0.14, t - b); yaw += y * u; z += d * u; } return { at: V.add(SEAT, [0, 0, z]), yaw, beats: 0, rubs: t > 14.5 ? 1 : 0 }; }
    if (t < IN - 0.03) return { at: nose, yaw: 0.6 + 0.5 * smooth(OFF, IN, t), beats: 0.6 * smooth(HIT, HIT + 0.1, t) * Math.sin(16 * t) ** 2, slow: 1 };
    if (t < COMES2) return null;
    if (t < SITS2) return near(nose, SITS2 - t, 1.2);
    return { at: nose, yaw: Math.PI + 0.35 - 0.5 * smooth(0, 0.14, t - 35.6), beats: 0 };
}
export const SEAT = [0.012, 0.475, 1.82];
/** The ground it stands on is the top of the bough. */
export const GROUND = (x, z) => { const [bx, by] = bough(z), d = x - bx, r = thick(z); return Math.abs(d) < r ? by + Math.sqrt(r * r - d * d) : by - 1; };
/** For what is heard of it (sound/touched.js): it closes round the bough, so what touches is told by how far it is from that all round; it is made five times as large as life, and weighs what such a one does. */
export const GAP = ([x, y, z]) => { const [bx, by] = bough(z); return Math.hypot(x - bx, y - by) - thick(z); }, MADE = () => 'wood', REAL = 0.2, HEAVY = 0.15;

export function bake() {
    const N = Math.ceil(LONG * RATE) + 1, B = AT.length, all = new Float32Array(16 * B * N), dt = 1 / RATE, R = new Array(B), P = new Array(B), nose = new Float32Array(3 * N), perch = new Float32Array(3 * N), heart = new Float32Array(3 * N), mouth = new Float32Array(3 * N), lip = new Float32Array(3 * N), judge = { short: 0, when: 0, whose: '' };
    const set = (n, r, p) => { const i = OF[n]; R[i] = r; P[i] = p; }, hang = (n, r, off = [0, 0, 0]) => { const i = OF[n], u = UP[i]; R[i] = r; P[i] = V.add(P[u], turn(R[u], V.add(V.sub(AT[i], AT[u]), off))); };
    const bow = {}, coil = [{ a: 0, v: 0 }, { a: 0, v: 0 }];
    for (let f = 0; f < N; f++) {
        const t = f * dt, k = rock(t), roll = rolls(t), feet = Object.fromEntries(LEGS.map((l) => [l.name, hand(l, t)])), breath = breathes(t) * Math.sin(2 * Math.PI * (0.36 * t + 0.02 * Math.sin(0.5 * t))), swell = swells(t);
        // Its trunk is carried over the bough, and leans as the bough does; it rocks fore and aft over feet that hold, and its weight goes over whichever side stands.
        const over = 0.013 * (feet.FR.air - feet.FL.air) + 0.007 * (feet.HR.air - feet.HL.air) + 0.012 * roll, z = way(t) + 0.035 * k + lean(t), c = bough(z), round = lies(z - 0.12), fore = clamp(1.1 * (feet.FR.on - feet.FL.on), -0.2, 0.2), hind = clamp(1.1 * (feet.HR.on - feet.HL.on), -0.2, 0.2);
        const root = mul(round, euler(0.036 * k - 0.5 * tall(t) + 0.03 * lean(t) / 0.11, 0.25 * (fore + hind), 0.045 * roll - 1.6 * over)), high = 0.292 + tall(t) + 0.005 * Math.cos(2 * beat(t)) * rocks(t);
        set('mid', root, V.add(V.add(c, turn(round, [over, high, 0])), V.mul(along(z), -0.130)));
        hang('pelvis', mul(root, euler(0.06 * lean(t) / 0.11, hind - 0.035 * roll, -0.03 * roll))); hang('chest', mul(root, euler(-0.12 * lean(t) / 0.11, fore + 0.035 * roll, 0.02 * roll)));
        // Its head goes with the rocking, but less, and is turned slowly.
        const hold = facing(V.mix(along(z + 0.2), [0, 0, 1], 0.6)), chest = R[OF.chest], face = mul(hold, euler(nod(t) + chews(t) +0.022 * Math.sin(1.1 * t) * (1 - grips(t)) - 0.025 * k, look(t) + 0.018 * Math.sin(0.7 * t) * (1 - grips(t)) - 0.02 * roll, cock(t) + 0.03 * roll));
        hang('neck', mul(swing(turn(chest, [0, 0, 1]), V.unit(V.add(turn(chest, [0, 0, 1]), turn(face, [0, 0, 1])))), chest), [0, 0, -0.10 * 0.027 * k]); hang('head', face, [0, 0, -0.25 * 0.027 * k + 0.22 * lean(t)]);
        hang('jaw', mul(face, rx(jaw(t)))); hang('throat', R[OF.jaw], [0, -0.003 - 0.010 * swallow(t) - 0.0035 * breath - 0.012 * swell, 0]); hang('belly', root, [0, 0.0035 * breath + 0.003 * swell, 0]);
        for (const [n, s] of [['L', 1], ['R', -1]]) {
            const shut = lids(s, t), tight = shut > 0.6 ? squeezes(t) : 0, q = shutting(s, shut + 0.10 * tight), way = [EYE.way[0] * s, EYE.way[1], EYE.way[2]];
            hang(`side${n}`, root, [s * (0.0045 * breath + 0.0040 * swell), 0, 0]); hang(`eye${n}`, mul(face, mul(ry(-s * 0.57 * gaze(GAZE[n], t, 1)), about([0, 0, 1], s * gaze(GAZE[n], t, 2)))), V.mul(way, -0.0030 * shut - 0.0045 * tight));
            const e = R[OF[`eye${n}`]]; hang(`ball${n}`, e, q.ball); hang(`lidup${n}`, mul(e, q.up)); hang(`lidlow${n}`, mul(e, q.low));
        }

        for (const leg of LEGS) {
            const L = leg.name, g = feet[L], at = g.on + leg.z, rest = LEG[L[0]].map(([x, y, q]) => [x * leg.side, y, q]), up = leg.fore ? chest : R[OF.pelvis], uo = OF[leg.fore ? 'chest' : 'pelvis'], hip = V.add(P[uo], turn(up, V.sub(rest[0], AT[uo])));
            // The foot sits on the bough, turned a little toward its own side; off it, it goes out and up, its toes trailing and then reaching.
            const foot = mul(gripper(lies(at), leg.side, { spread: g.open }), rx(g.tilt)), centre = V.add(bough(at), turn(foot, [leg.side * (0.010 * g.open + g.wide), g.up, 0]));
            // (In the air it hangs from its wrist, half way to where its shank points, and its toes are where they were.)
            const reach = (held) => limb(rest, { from: hip, to: V.add(centre, turn(held, V.sub(rest[2], rest[3]))), held: up, pole: turn(up, [leg.side * 1.0, 0.45, leg.fore ? -0.55 : 0.60]), soft: 0.93 });
            const first = reach(foot), down = turn(foot, [0, 1, 0]), held = mul(swing(down, V.unit(V.mix(down, V.unit(V.sub(first.knee, first.ankle)), 0.60 * g.air))), foot), it = reach(held); if (it.short > judge.short) { judge.short = it.short; judge.when = t; judge.whose = L; }
            // (Its two bundles part from their roots, and then straighten: tongs opening. As they close, the ends come round last.)
            set(`${L}0`, it.upper, hip); set(`${L}1`, it.lower, it.knee); set(`${L}2`, held, it.ankle); for (const [n, s] of [['out', leg.side], ['in', -leg.side]]) { const open = g.open * (n === 'in' ? 1 - 0.65 * g.by : 1), r = mul(held, rz(s * 0.36 * open)); hang(`${L}${n}`, r); hang(`${L}${n}t`, mul(r, rz(s * 0.90 * open))); } /* (the inner one is kept nearer in as it goes by the other foot) */
        }

        // Its tail is laid along its line, joint by joint; the coil at its end swings late after what carries it.
        for (const [q, want, w] of [[coil[0], -0.35 * k * 0.5, 5.5], [coil[1], 0.05 * Math.sin(0.8 * t) + 0.05 * roll + 0.10 * smooth(29, 31, t), 7]]) { if (!f) q.a = want; for (let n = 0; n < 2; n++) { q.v += ((want - q.a) * w * w - 0.7 * w * q.v) * dt / 2; q.a += q.v * dt / 2; } }
        const pelvis = R[OF.pelvis], start = V.add(P[OF.pelvis], turn(pelvis, V.sub(AT[OF.tail0], AT[OF.pelvis]))), line = tailLine(start, turn(pelvis, [0, 0, -1]), t, [coil[0].a, coil[1].a], bow); let r = pelvis, at = start, i0 = 0;
        for (let i = 0; i < TAIL; i++) { const part = TAIL_LONG * (tailJoint(i + 1) - tailJoint(i)); let to = null; for (; i0 + 1 < line.length; i0++) { const a = V.sub(line[i0], at), b = V.sub(line[i0 + 1], at); if (V.len(b) < part) continue; let lo = 0, hi = 1; for (let n = 0; n < 14; n++) { const m = (lo + hi) / 2; if (V.len(V.mix(a, b, m)) < part) lo = m; else hi = m; } to = V.add(at, V.mix(a, b, hi)); break; }
            const way = to ? V.unit(V.sub(to, at)) : turn(r, [0, 0, -1]); r = mul(swing(turn(r, [0, 0, -1]), way), r); set(`tail${i}`, r, at); at = V.add(at, V.mul(way, part)); }

        for (let i = 0; i < B; i++) { const m = R[i], d = V.sub(P[i], turn(m, AT[i])), o = 16 * (B * f + i); for (let a = 0; a < 3; a++) { all[o + 4 * a] = m[a]; all[o + 4 * a + 1] = m[3 + a]; all[o + 4 * a + 2] = m[6 + a]; all[o + 12 + a] = d[a]; } all[o + 15] = 1; }
        const H = OF.head, J = OF.jaw, put = (to, p) => to.set(V.add(P[H], turn(face, V.sub(p, AT[H]))), 3 * f), low = (to, p) => to.set(V.add(P[J], turn(R[J], V.sub(p, AT[J]))), 3 * f); put(nose, [0, 0.392, 0.488]); low(mouth, [0, 0.3660, 0.245]); low(lip, [0, 0.3815, 0.462]); put(perch, [0, 0.4245, 0.462]); heart.set(P[OF.chest], 3 * f);
    }
    return { count: N, bones: B, all, nose, perch, heart, mouth, lip, judge };
}
/** Its tongue at t: how far out (0 in .. 1 at the fly); nothing while it is in. Its end is seen between its lips before it goes. */
export const out = (t) => (t < 19.6 || t > IN ? null : t < FIRE ? 0.030 * smooth(19.6, 20.6, t) : t < FIRE + REACH ? 0.030 + 0.970 * smooth(-0.35, 1.0, (t - FIRE) / REACH) : t < FIRE + REACH + HOLD ? 1 : 1 - ((t - FIRE - REACH - HOLD) / BACK) ** 1.35);
