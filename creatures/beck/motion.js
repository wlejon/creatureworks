// Beck's dance, worked out whole: bake() -> its bones and its plumes, 60 a second.
// Said here: when and where each foot comes down (STEPS), how high it carries itself, what its fans, its neck and its train are to do. How its weight goes over its feet, before each step and
// after each leap, is worked out from the footfalls (motion/weight.js); its neck and its fans come after its body as things on springs; its plumes are chains in the air (motion/chains.js).
import { ONE, V, clamp, euler, keys, mul, rx, ry, rz, smooth, swing, turn } from '../../bodies/vec.js';
import { between } from '../../motion/blend.js';
import { chains } from '../../motion/chains.js';
import { limb } from '../../motion/grip.js';
import { balanced, follow, footfalls, heft, weigh } from '../../motion/weight.js';
import { parts, AT, ELBOW, FOOT, HIP, HOCK, KNEE, NAMES, NECK, OF, PLUMES, QUILLS, SHOULDER, TIP, TOES, UP, WRIST } from './body.js';
export const LONG = 33, RATE = 60, STAND = 0.930 /* (how high its middle is as it stands) */;
export const FROM = ['creatures/beck/motion.js', 'creatures/beck/body.js', 'motion/weight.js', 'motion/blend.js', 'motion/chains.js', 'motion/grip.js', 'bodies/vec.js'];
const D = Math.PI / 180, mix = (a, b, t) => a + (b - a) * t, bell = (a, b, t, e = 0.35) => smooth(a, a + e * (b - a), t) * smooth(b, b - e * (b - a), t);

// ── Where its feet go ────────────────────────────────────────────────────────
const APART = 0.050, stand = (x, z, yaw, k) => { const s = k === 'L' ? APART : -APART; return [x + s * Math.cos(yaw), z - s * Math.sin(yaw), yaw]; };
/** The way it comes in by: a slow bend to the middle. */
const inWay = (s) => { const u = clamp(s / 4.6), yaw = mix(74, 14, u ** 1.3) * D; let x = 0, z = 0; for (let k = 40; k > 0; k--) { const w = 1 - (k - 0.5) / 40 * (1 - u), a = mix(74, 14, w ** 1.3) * D, d = 4.6 * (1 - u) / 40; x -= Math.sin(a) * d; z -= Math.cos(a) * d; } return [x, z, yaw]; };
const M = [], go = (foot, lift, long, to, high = 0.16) => M.push({ foot, lift, land: lift + long, to, high });
const foot = (i) => (i % 2 ? 'R' : 'L');
// It wades in: seven long steps, each foot drawn up out of the water and set down again on its toes; the last closes.
for (let i = 0; i < 8; i++) go(foot(i), 0.55 + 0.80 * i, 0.60, stand(...inWay(Math.min(4.6, 0.66 * (i + 1))), foot(i)), i === 7 ? 0.10 : 0.21);
// It stands; one foot goes up, and is held there while it listens.
const HERE = inWay(4.6); go('L', 7.35, 1.75, stand(0, 0.02, 10 * D, 'L'), 0.30);
// Aside, and back; and aside the other way.
[['L', 11.55, 0.34, 6], ['R', 12.02, 0.34, 4], ['L', 12.50, 0.72, 8], ['R', 12.98, 0.70, 4], ['R', 13.62, 0.34, -6], ['L', 14.10, 0.34, -4], ['R', 14.58, -0.04, -8], ['L', 15.06, -0.02, 0]].forEach(([k, t, x, y]) => go(k, t, 0.36, stand(x, 0.02, y * D, k), 0.17));
// Round, once and a half and a little, on quick feet: slow into it, slow out of it.
const TURNS = 11, ROUND = 720; { let t = 16.0; for (let i = 0; i < TURNS; i++) { const u = (i + 1) / TURNS, w = 0.24 + 0.16 * Math.abs(2 * u - 1) ** 1.6; go(foot(i), t, 0.70 * w, stand(0.03 * Math.sin(5 * u), 0.03, ROUND * smooth(-0.12, 1.06, u) / smooth(-0.12, 1.06, 1) * D, foot(i)), 0.085); t += w; } }
// Two leaps; the second the higher, and a quarter round in the air and back.
export const LEAPS = [[21.10, 21.64], [22.42, 23.10]]; const Y0 = ROUND * D;
for (const k of ['L', 'R']) { go(k, LEAPS[0][0] + (k === 'L' ? 0 : 0.03), LEAPS[0][1] - LEAPS[0][0] - (k === 'L' ? 0.03 : 0), stand(-0.30, 0.42, Y0 - 24 * D, k), 0.20); go(k, LEAPS[1][0] + (k === 'R' ? 0 : 0.03), LEAPS[1][1] - LEAPS[1][0] - (k === 'R' ? 0.03 : 0), stand(0.10, 0.72, Y0 + 10 * D, k), 0.24); }
// All of it open, on one leg.
go('R', 24.15, 2.55, stand(0.09, 0.70, Y0 + 8 * D, 'R'), 0.36);
// It turns to the water, and stands.
[['L', 27.35, 40], ['R', 27.95, 74], ['L', 28.55, 104], ['R', 29.12, 116]].forEach(([k, t, y]) => go(k, t, 0.46, stand(0.10, 0.68, Y0 + y * D, k), 0.12));
export const STEPS = footfalls({ L: stand(...inWay(0), 'L'), R: stand(...inWay(0), 'R') }, M, LONG), FEET = { '+': STEPS.L, '-': STEPS.R };
/** Where the water is stirred: [x, z, when, how hard]. */
export const STIRRED = [...STEPS.L, ...STEPS.R].flatMap((s) => [...(s.from > 0 ? [[s.at[0], s.at[1], s.from, LEAPS.some(([, b]) => Math.abs(b - s.from) < 0.05) ? 1 : 0.45]] : []), ...(s.to < LONG ? [[s.at[0], s.at[1], s.to, 0.22]] : [])]).sort((a, b) => a[2] - b[2]);

// ── What it does with the rest of itself ─────────────────────────────────────
/** How high it carries its middle, under or over where it stands. */
const rise = keys([0, 0.005], [6.9, 0.005], [7.5, 0.020], [9.0, 0.020], [9.8, 0.0], [10.55, -0.17], [11.0, -0.17], [11.6, -0.02], [12.3, -0.05], [12.75, 0.01], [13.4, -0.04], [14.4, -0.06], [14.85, 0.01], [15.6, -0.06], [16.4, -0.01], [18.0, 0.015], [19.3, 0.0], [20.1, 0.0], [20.80, -0.20], [21.10, -0.01], [21.64, -0.02], [21.86, -0.19], [22.12, -0.21], [22.42, 0.0], [23.10, -0.02], [23.34, -0.22], [24.1, -0.05], [24.8, -0.018], [26.6, -0.02], [27.3, -0.02], [30, 0.0], [31.5, 0.015], [LONG, 0.010]);
const PATH = weigh(STEPS, { time: LONG, high: (t) => STAND + rise(t), soft: 0.20 }), S = (of, quick, loose) => follow(of, { time: LONG, quick, loose });
/** How its breast is lifted (degrees, up +). */
const lifts = S(keys([0, 6], [7.0, 10], [9.8, 6], [10.6, -26], [11.0, -26], [11.8, 14], [13.4, 8], [15.6, 6], [16.6, 16], [19.2, 14], [20.8, -8], [21.25, 24], [21.9, -4], [22.5, 28], [23.3, -6], [24.4, 30], [26.6, 26], [28, 8], [30.5, 12], [LONG, 14]), 1.8, 0.65);
/** Its fans, left and right: how far out, how far up; and nothing of either is shut. */
const pair = (L, R = L) => [L, R], arm = (k, i) => S((t) => k[i](t), 1.9, 0.55);
const OUT = pair(keys([0, 0], [7.4, 0.0], [8.4, 0.14], [9.4, 0], [10.2, 0.35], [11.0, 0.6], [11.7, 0.95], [12.8, 0.9], [13.6, 0.15], [15.2, 0.35], [16.2, 1], [19.0, 1], [19.9, 0.35], [20.8, 0.25], [21.15, 1], [21.6, 0.9], [22.0, 0.35], [22.45, 1], [23.0, 1], [23.5, 0.6], [24.4, 0], [LONG, 0]), keys([0, 0], [7.4, 0.0], [8.4, 0.10], [9.4, 0], [10.2, 0.35], [11.0, 0.6], [11.7, 0.15], [13.3, 0.15], [14.05, 0.95], [15.2, 0.8], [16.2, 1], [19.0, 1], [19.9, 0.35], [20.8, 0.25], [21.15, 1], [21.6, 0.9], [22.0, 0.35], [22.45, 1], [23.0, 1], [23.5, 0.6], [24.4, 0], [LONG, 0]));
const HIGH = pair(keys([0, 0], [11.2, 0], [11.9, 0.55], [12.9, 0.5], [13.6, 0], [23.5, 0.1], [24.5, 1], [26.5, 1], [27.6, 0], [LONG, 0]), keys([0, 0], [13.4, 0], [14.1, 0.55], [15.0, 0.5], [15.7, 0], [23.5, 0.1], [24.62, 1], [26.5, 1], [27.75, 0], [LONG, 0]));
const out = [0, 1].map((i) => arm(OUT, i)), high = [0, 1].map((i) => arm(HIGH, i));
/** Where its head is from the root of its neck, in the way it faces: aside, up, ahead (m). */
const aside = keys([0, 0], [7.6, 0.02], [8.2, 0.07], [9.2, 0.0], [11.5, 0], [12.2, -0.15], [13.2, -0.08], [13.7, 0.04], [14.4, 0.15], [15.2, 0.08], [15.9, 0], [17.5, 0.10], [19.4, 0.03], [20, 0], [LONG, 0]);
const above = keys([0, 0.40], [6.6, 0.42], [7.6, 0.53], [9.2, 0.50], [9.9, 0.42], [10.6, 0.00], [11.05, 0.02], [11.8, 0.42], [15.6, 0.40], [16.8, 0.38], [19.0, 0.42], [20.8, 0.26], [21.2, 0.45], [21.9, 0.32], [22.5, 0.50], [23.3, 0.30], [24.4, 0.44], [25.0, 0.37], [26.6, 0.38], [27.6, 0.41], [29.5, 0.43], [31, 0.545], [LONG, 0.54]);
const ahead = keys([0, 0.20], [6.6, 0.18], [7.6, 0.07], [9.4, 0.10], [10.6, 0.46], [11.05, 0.44], [11.8, 0.06], [15.6, 0.12], [16.8, -0.06], [18.4, -0.08], [19.4, 0.08], [20.8, 0.28], [21.2, 0.02], [21.9, 0.22], [22.5, -0.02], [23.3, 0.24], [24.4, -0.10], [25.0, -0.17], [26.6, -0.14], [27.6, 0.08], [31, 0.07], [LONG, 0.07]), reach = S((t) => [aside(t), above(t), ahead(t)], 1.7, 0.72);
/** Its head: nod (down +), turn (left +), tilt; and it goes back and forward against its body as it walks, to see the while. */
const nod = S(keys([0, 10], [6.6, 12], [7.5, 2], [9.2, 6], [10.6, 48], [11.05, 44], [11.8, -6], [13.5, 6], [16.6, -8], [19, 6], [20.8, 24], [21.3, -12], [22, 16], [22.6, -16], [23.4, 26], [24.5, -30], [26.4, -26], [27.6, 10], [29, 4], [30.6, -3], [LONG, -4]), 2.2, 0.75);
const look = S(keys([0, -6], [3.2, 10], [5.6, -8], [7.4, 4], [7.75, 38], [8.5, 38], [8.75, -30], [9.5, -28], [10.2, 0], [11.7, -26], [13.0, -18], [13.9, 26], [15.2, 16], [15.9, 0], [17.0, 34], [18.6, 30], [19.6, 0], [24, 0], [27.0, 0], [27.5, 46], [28.6, 34], [29.8, 14], [LONG, 12]), 2.6, 0.8);
const tilt = S(keys([0, 0], [7.8, 0], [8.1, 15], [8.6, 15], [8.9, -13], [9.4, -10], [10, 0], [12.0, 12], [13.2, 4], [14.0, -12], [15.2, -4], [16, 0], [17.4, 10], [19.4, 0], [30.4, 0], [30.9, 9], [LONG, 7]), 2.4, 0.75);
/** Its train: how far it is raised, how wide it is spread; its crest; its ears; how bright its lamps are. */
export const raised = S(keys([0, 0.05], [9.6, 0.05], [10.8, 0.30], [11.8, 0.42], [15.5, 0.40], [16.6, 0.72], [19.2, 0.66], [20.9, 0.42], [21.3, 0.62], [23.4, 0.46], [24.5, 1], [26.7, 1], [28.4, 0.18], [LONG, 0.12]), 1.2, 0.6), wide = S(keys([0, 0.05], [9.6, 0.05], [11.6, 0.35], [15.5, 0.35], [16.8, 0.65], [19.4, 0.5], [21, 0.35], [23.4, 0.45], [24.6, 1], [26.6, 1], [28.4, 0.12], [LONG, 0.10]), 1.2, 0.6);
const crest = S(keys([0, 0.10], [7.4, 0.15], [7.8, 0.7], [9.2, 0.45], [10.4, 0.2], [11.8, 0.6], [16.5, 0.3], [19.5, 0.5], [24.3, 1], [26.6, 0.9], [28, 0.2], [30.2, 0.3], [30.8, 0.9], [LONG, 0.8]), 2.2, 0.5), ears = S(keys([0, 0.2], [7.6, 0.9], [9.3, 0.6], [10.4, 0], [16, 0.1], [24.6, 0.7], [27, 0.3], [30.3, 0.5], [30.8, 1], [LONG, 0.95]), 2.4, 0.5);
export const glow = keys([0, 0], [9.4, 0.0], [11.0, 0.16], [12.4, 0.32], [16.0, 0.34], [18.0, 0.62], [20.6, 0.50], [22.8, 0.70], [24.4, 0.85], [25.2, 1.25], [26.6, 1.1], [28.4, 0.34], [30.6, 0.30], [31.4, 0.62], [LONG, 0.7]);
const shivers = (t) => bell(9.42, 10.02, t, 0.3), quivers = (t) => bell(24.7, 26.7, t, 0.2);
export const fluff = (t) => 1.0 * bell(9.2, 10.2, t, 0.3) + 0.35 * bell(24.4, 26.8, t, 0.2);
const BLINKS = [2.1, 5.4, 8.62, 10.55, 13.45, 16.05, 19.7, 21.9, 23.35, 26.9, 28.1, 30.05]; export const blink = (t) => { let b = 0; for (const a of BLINKS) { const w = a === 10.55 ? 0.7 : 0.22; b = Math.max(b, bell(a, a + w, t, 0.4)); } return Math.max(b, 0.72 * bell(25.0, 26.5, t, 0.25)); };

// ── How it stands and goes ───────────────────────────────────────────────────
/** A foot at t: where its ankle is, which way it points, how far its heel is up, how far its toes are folded. */
export function footAt(k, t) {
    const l = FEET[k]; let i = 0; while (i + 1 < l.length && t >= l[i + 1].from) i++; const s = l[i], n = l[i + 1];
    if (t <= s.to || !n) { const up = 0.85 * smooth(s.to - 0.20, s.to, t) + 0.35 * (1 - smooth(s.from, s.from + 0.12, t)) * (s.from > 0 ? 1 : 0); return { p: [s.at[0] + 0.045 * Math.sin(s.yaw) * up, FOOT[1] + 0.075 * up, s.at[1] + 0.045 * Math.cos(s.yaw) * up], yaw: s.yaw, heel: up, fold: 0 }; }
    // (Up and a little back out of the water, its toes shut; forward; opened, and down.)
    const long = n.from - s.to, u = (t - s.to) / long, held_ = long > 1.2, a = held_ ? 0.26 : 0.46, b = held_ ? 0.78 : 0.52, h = smooth(0, a, u) * smooth(1, b, u), f = smooth(held_ ? 0.55 : 0.20, held_ ? 0.95 : 0.92, u), yaw = mix(s.yaw, n.yaw, smooth(0.1, 0.9, u)), back = 0.085 * h * (1 - smooth(0.25, 0.75, u)) * Math.min(1, n.high / 0.15), up = mix(0.85, 0.35, smooth(0.5, 1, u)), g = 0.045 * up;
    return { p: [mix(s.at[0], n.at[0], f) + (g - back) * Math.sin(yaw), FOOT[1] + 0.075 * up + n.high * h, mix(s.at[1], n.at[1], f) + (g - back) * Math.cos(yaw)], yaw, heel: mix(0.85, 1.15, h) * smooth(1.0, 0.72, u) + 0.35 * smooth(0.72, 1, u), fold: h };
}
const faced = S((t) => (footAt('+', t + 0.05).yaw + footAt('-', t + 0.05).yaw) / 2, 2.6, 0.78);
/** A thing's turn, laid out with its length along `d` and its upper side to `n`, from how it was made: along `d0`, its upper side to `n0`. */
const frame = (d, n) => { const x = V.unit(d), z = V.unit(V.cross(x, n)), y = V.cross(z, x); return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]; }, flip = (m) => [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]], laid = (d, n, d0, n0) => mul(frame(d, n), flip(frame(d0, n0)));
/** Its fans shut, out, and up: the way of each piece of its arm (left), of its innermost, middle and outermost quill, and where the upper side of it all faces; in its breast's own turn. */
const HOLDS = [
    { upper: [0.30, -0.36, -0.88], arm: [0.10, 0.10, 0.99], hand: [0.05, -0.18, -0.98], q: [[0.03, -0.42, -0.91], [0.04, -0.36, -0.93], [0.05, -0.30, -0.95]], n: [1, 0.12, 0.05] },
    { upper: [0.91, 0.22, -0.34], arm: [0.92, 0.30, 0.24], hand: [0.96, 0.22, -0.12], q: [[0.10, -0.08, -1], [0.62, 0.02, -0.78], [0.97, 0.20, -0.14]], n: [-0.12, 1, 0.10] },
    { upper: [0.66, 0.66, -0.36], arm: [0.42, 0.90, 0.10], hand: [0.10, 0.99, 0.02], q: [[0.97, -0.22, -0.18], [0.86, 0.50, -0.16], [0.10, 0.99, -0.10]], n: [-0.05, 0.10, -1] },
];
const off = (a, b) => V.sub(b, a), all3 = (way, rest) => between(HOLDS.map((H) => laid(way(H), H.n, rest, [0, 1, 0])), 1);
const HELD = { upper: all3((H) => H.upper, off(SHOULDER, ELBOW)), arm: all3((H) => H.arm, off(ELBOW, WRIST)), hand: all3((H) => H.hand, off(WRIST, TIP)) };
QUILLS.forEach((q, i) => { const v = q.u; HELD[`f${i}`] = all3(({ q: [a, b, c] }) => V.add(V.mul(a, (1 - v) * (1 - v)), V.add(V.mul(b, 2 * v * (1 - v)), V.mul(c, v * v))), q.way); });

/** All of it at t: each bone's turn from how it was made, and its place. */
export function pose(t, path = PATH) {
    const R = [], P = [], set = (n, r, p) => { R[OF[n]] = r; P[OF[n]] = p; }, c = path.at(t), g = PATH.push(Math.max(t, 0.15)), yaw = faced(t), face = ry(yaw), breath = Math.sin(2 * Math.PI * 0.33 * t);
    // Its trunk: it leans the way it is pushed; its hip drops a little on the side whose foot is up; it shivers.
    const lean = V.unit([clamp(0.55 * g[0], -0.4, 0.4), 1, clamp(0.55 * g[2], -0.4, 0.4)]), foot = { '+': footAt('+', t), '-': footAt('-', t) }, drop = 0.10 * (foot['-'].fold - foot['+'].fold), sh = shivers(t) * Math.sin(2 * Math.PI * 7.4 * t);
    const trunk = mul(swing([0, 1, 0], lean), mul(face, euler(-lifts(t) * D * 0.55, 0.25 * sh, 0.16 * sh + drop * 0.6))), chest = mul(trunk, euler(-lifts(t) * D * 0.45 - 0.012 * breath, 0, -0.10 * sh)), mid = [0, STAND, 0];
    set('pelvis', trunk, V.add(c, turn(trunk, V.sub(AT[OF.pelvis], mid)))); const waist = V.add(c, turn(trunk, V.sub([0, 0.930, 0], mid))); set('chest', chest, V.add(waist, turn(chest, V.sub(AT[OF.chest], [0, 0.930, 0]))));
    const inChest = (p) => V.add(P[OF.chest], turn(chest, V.sub(p, AT[OF.chest]))), inPelvis = (p) => V.add(P[OF.pelvis], turn(trunk, V.sub(p, AT[OF.pelvis])));
    // Its legs.
    for (const [k, s] of [['+', 1], ['-', -1]]) {
        const f = foot[k], side = ([x, y, z]) => [x * s, y, z], hip = inPelvis(side(HIP)), far = V.len(V.sub(f.p, hip)), bent = clamp((0.862 - far) * 2.3, -0.30, 1.30), th = mul(trunk, rx(-bent)), knee = V.add(hip, turn(th, side(off(HIP, KNEE)))), L = limb([side(KNEE), side(HOCK), side(FOOT)], { from: knee, to: f.p, held: trunk, pole: turn(face, [0.12 * s, 0, -1]), slack: 0.03 });
        set(`thigh${k}`, th, hip); set(`shin${k}`, L.upper, knee); set(`shank${k}`, L.lower, L.knee); const sole = mul(ry(f.yaw), rx(0.95 * f.heel)); set(`foot${k}`, sole, L.ankle);
        TOES.forEach((q, i) => { const a = q.turn * D * s, shut = mul(ry(-0.75 * a * f.fold * (i === 3 ? 0 : 1)), ONE), axis = [Math.cos(a), 0, -Math.sin(a)], droop = (i === 3 ? 0.1 : 0.75) * f.fold - (i === 3 ? 0 :0.22 * f.heel * (1 - f.fold)) /* (its toes stay on their tips till the leg is straight) */, c2 = Math.cos(droop), s2 = Math.sin(droop), [x, , z] = axis, bend = [c2 + x * x * (1 - c2), -z * s2, x * z * (1 - c2), z * s2, c2, -x * s2, x * z * (1 - c2), x * s2, c2 + z * z * (1 - c2)]; set(`toe${k}${i}`, mul(sole, mul(shut, bend)), L.ankle); });
    }
    // Its fans, each quill a little after the one within it.
    for (const [e, [k, s]] of [['+', 1], ['-', -1]].entries()) {
        const held = (piece, late) => { const u = Math.max(0, t - late), o = clamp(out[e](u), -0.1, 1.1), h = clamp(high[e](u), -0.1, 1.1), over = 0.7 * clamp(h) * (1 - clamp(h)), shut = Math.max(0, 1 - o - h - over); let m = HELD[piece]([shut, o * (1 - 0.6 * clamp(h)) + over, h]); if (s < 0) m = [m[0], -m[1], -m[2], -m[3], m[4], m[5], -m[6], m[7], m[8]]; const q = quivers(t); return mul(chest, q ? mul(ry(0.04 * q * Math.sin(2 * Math.PI * 8.6 * t - 9 * late)), m) : m); };
        const up = held('upper', 0), sh = inChest([SHOULDER[0] * s, SHOULDER[1], SHOULDER[2]]), el = V.add(sh, turn(up, off([SHOULDER[0] * s, SHOULDER[1], SHOULDER[2]], [ELBOW[0] * s, ELBOW[1], ELBOW[2]])));
        const fo = held('arm', 0.03), wr = V.add(el, turn(fo, off([ELBOW[0] * s, ELBOW[1], ELBOW[2]], [WRIST[0] * s, WRIST[1], WRIST[2]]))), ha = held('hand', 0.06); set(`upper${k}`, up, sh); set(`arm${k}`, fo, el); set(`hand${k}`, ha, wr);
        QUILLS.forEach((q, i) => { const [r, p, a0] = q.on === 'hand' ? [ha, wr, WRIST] : [fo, el, ELBOW]; set(`f${k}${i}`, held(`f${i}`, 0.05 + 0.10 * q.u), V.add(p, turn(r, [(q.at[0] - a0[0]) * s, q.at[1] - a0[1], q.at[2] - a0[2]]))); });
    }
    // Its neck: from its root to where its head is to be, bent more or less as it was made, as long as it is.
    const root = inChest(NECK[0]), [rxx, ryy, rzz] = reach(t), end = V.add(root, turn(face, [rxx + 0.02 * sh, ryy, rzz])), d0 = off(NECK[0], NECK.at(-1)), l0 = V.len(d0), e0 = V.mul(d0, 1 / l0), links = NECK.slice(1).map((p, i) => V.len(off(NECK[i], p))), total = links.reduce((a, b) => a + b, 0);
    let to = V.sub(end, root), far = V.len(to); if (far > 0.985 * total) { to = V.mul(to, 0.985 * total / far); far = 0.985 * total; } const e1 = V.mul(to, 1 / far), base = mul(swing(turn(face, e0), e1), face);
    const line = (bow) => NECK.map((p) => { const v = V.sub(p, NECK[0]), a = V.dot(v, e0), q = V.sub(v, V.mul(e0, a)); return V.add(root, V.add(V.mul(e1, a * far / l0), turn(base, V.mul(q, bow)))); }), size = (l) => { let s = 0; for (let i = 1; i < l.length; i++) s += V.len(off(l[i - 1], l[i])); return s; };
    let lo = 0, hi = 12; for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2; if (size(line(m)) < total) lo = m; else hi = m; } const shape = line(lo), N = [root]; { let i = 1, left = 0, at = root; for (const l of links) { let need = l; while (i < shape.length) { const v = off(at, shape[i]), q = V.len(v); if (q >= need || i === shape.length - 1) { at = V.add(at, V.mul(v, need / (q || 1))); break; } need -= q; at = shape[i++]; } N.push(at); } void left; }
    const Y = yaw + look(t) * D, head = mul(ry(Y), mul(rx(nod(t) * D), rz(tilt(t) * D + 0.10 * sh)));
    for (let i = 0; i + 1 < NECK.length; i++) { const u = i / (NECK.length - 1), held = mul(face, ONE), d = V.unit(off(NECK[i], NECK[i + 1])), way = V.unit(off(N[i], N[i + 1])), r = mul(swing(turn(held, d), way), held), w = look(t) * D * smooth(0.25, 1, u) * 0.85; set(`neck${i}`, mul(aboutAxis(way, w), r), N[i]); }
    set('head', head, N.at(-1)); for (const n of ['lid+', 'lid-', 'under+', 'under-']) set(n, head, V.add(N.at(-1), turn(head, V.sub(AT[OF[n]], AT[OF.head]))));
    return { R, P };
}
const aboutAxis = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a), d = 1 - c; return [c + x * x * d, x * y * d - z * s, x * z * d + y * s, y * x * d + z * s, c + y * y * d, y * z * d - x * s, z * x * d - y * s, z * y * d + x * s, c + z * z * d]; };
/** What a pose comes to for the card: each bone by how it has gone from where it was made, sixteen numbers. */
export function gone({ R, P }, all = new Float32Array(16 * NAMES.length), o = 0) { for (let i = 0; i < NAMES.length; i++, o += 16) { const m = R[i], d = V.sub(P[i], turn(m, AT[i])); for (let a = 0; a < 3; a++) { all[o + 4 * a] = m[a]; all[o + 4 * a + 1] = m[3 + a]; all[o + 4 * a + 2] = m[6 + a]; all[o + 12 + a] = d[a]; } all[o + 15] = 1; } return all; }

/** How a plume is held: { root, turn, out, back }. */
function holds({ bone, root, q, train, ear, side }, t, b) {
    const i = OF[bone], held = b.R[i], at = V.add(b.P[i], turn(held, V.sub(root, AT[i])));
    if (train) { const r = clamp(raised(t), 0, 1.1), w = clamp(wide(t), 0, 1.1), lean = -q * mix(0.16, 1.28, w) + 0.020 * quivers(t) * Math.sin(2 * Math.PI * 8.6 * t + 2 * q), a = mix(1.72, 0.10, r) + 0.10 * Math.abs(q) * r, on = mix(0.10, 0.80, r); return { root: at, turn: held, out: [-Math.sin(lean), Math.cos(lean), 0], back: (y) => a + on * y * y }; }
    if (ear) { const e = clamp(ears(t), 0, 1.1); return { root: at, turn: held, out: V.unit([side * mix(0.55, 0.62, e), 0.60, 0]), back: (y) => mix(1.25, 0.10, e) + 0.75 * y * y }; }
    const c = clamp(crest(t), 0, 1.15); return { root: at, turn: held, out: [0.04 * Math.sin(9 * q), 1, 0], back: (y) => mix(1.42 - 0.06 * q, -0.25 + 1.15 * q, c) + mix(0.25, 0.42, c) * y * y };
}

export function bake() {
    const N = LONG * RATE + 1, B = AT.length, all = new Float32Array(16 * B * N), SUB = 2, head = new Float32Array(3 * N), chest = new Float32Array(3 * N), lamps = new Float32Array(3 * N * PLUMES.filter((p) => p.train).length), middle = heft(parts(), AT), path = balanced(PATH, (t, way) => middle(pose(t, way)), { time: LONG }); let b;
    const { veils, step } = chains(PLUMES, { dt: 1 / (RATE * SUB), floor: 0.016, drag: 15, steady: 0.9, aim: (v, i, t) => holds(v, t, b), stiff: (v, y, t) => (v.train ? 0.40 * (1 - y) ** 3 + 0.030 * (1 - y) + 0.006 : 0.40 * (1 - y) ** 2 + 0.03), whole: (v, y, t) => (v.train ? 0.10 * (1 - y) ** 2 + 0.010 + 0.016 * clamp(raised(t)) : 0.16 * (1 - y) + 0.06),
        wind: (p, e, y, t) => [0.7 * y * Math.sin(1.3 * p[e + 1] + 0.9 * t + p[e + 2]), -1.5 * y + 0.4 * y * Math.sin(1.4 * p[e] + 0.8 * t), 0.7 * y * Math.sin(1.5 * p[e] + 1.1 * t)] });
    const run = (t, first) => { b = pose(Math.max(0, t), path); step(Math.max(0, t), first); }, films = veils.map((v) => new Float32Array(v.p.length * N)); for (let k = 0; k < 2 * RATE; k++) run(0, k === 0);
    for (let f = 0; f < N; f++) { for (let s = 0; s < SUB; s++) run((f - 1 + (s + 1) / SUB) / RATE, false); gone(b, all, 16 * B * f); head.set(b.P[OF.head], 3 * f); chest.set(b.P[OF.chest], 3 * f); veils.forEach((v, i) => { films[i].set(v.p, v.p.length * f); if (v.train) lamps.set(v.p.subarray(v.p.length - 3), 3 * (f * (lamps.length / 3 / N) + i)); }); }
    return { count: N, bones: B, rate: RATE, all, head, chest, lamps, veils: veils.map(({ name, R, K, q = 0, train = false, crest = false, ear = false }, i) => ({ name, R, K, film: films[i], feeler: true, q, train, crest, ear })) };
}
void UP;
