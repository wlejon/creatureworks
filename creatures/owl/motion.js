// The owl's act, as its bones have it: on a snag with its back to us it turns its head right round to look; shakes the snow off; weaves its head to tell how far off a sound is;
// lets itself drop, levels out low over the snow and glides in on it without a stroke, its head still while its wings and its tail rock and correct; throws its feet ahead of its face and goes in;
// stands over what it has with its wings spread, looks round it to one side and the other, folds them, looks up.
// How it flies is motion/trip.js's; what only an owl's neck can do is done here.
import { V, clamp, keys, mul, ry } from '../../bodies/vec.js';
import { trip } from '../../motion/trip.js';
import { BODY, FLY, NAMES, OF, UPRIGHT, gone } from './body.js';

export const RATE = 120, SNAG = [2.55, 0], ROUND = 0.036, CATCH = 16.5, SHAKE = [5.55, 6.95], OFTEN = 6.4, RUNS = 0.374 /* (its back after its head, its tail after its back, s; not a whole number of swings, or all of it stands still at once) */, GO = 12.35;
const SINK = 0.38, PUSH = 0.28, AIR = 3.6;
/** When it leaves its bough, and when its feet go in; and how long its act is. */
export const LEAVE = GO + SINK + PUSH, TOUCH = LEAVE + AIR, LONG = TOUCH + 8.6;
/** Its wings shut, it draws its shoulders up and lets them down, and shuffles first one wing and then the other into place: when each is. */
export const SETTLE = [TOUCH + 6.05, TOUCH + 6.65, TOUCH + 6.93];
/** What its act is worked out from: when one of them changes it is worked out again. */
export const FROM = ['creatures/owl/motion.js', 'creatures/owl/body.js', 'motion/trip.js', 'motion/perch.js', 'bodies/vec.js'];
/** What it is of, for what is heard of it (sound/touched.js): snow; feathers, fringed, so that little that is high comes off its wings; and most of what is seen of it is feathers: it weighs hardly more than a kilo. */
export const MADE = () => 'snow', WEARS = { of: 'feathers', soft: 6 }, HEAVY = 1.1;
const RAD = Math.PI / 180, L = LEAVE, T = TOUCH;

export const SPEC = {
    time: LONG, gravity: 9.81, breath: 0.42, heave: 1.0, tailHz: 2.8, tailGive: 0.4, fans: 5, clear: 0.12, trim: 6.5,
    perches: [{ at: [SNAG[0] - ROUND, SNAG[1]], round: ROUND, lean: -UPRIGHT, sag: 0.028, hz: 1.9 }, { at: [0, CATCH], lean: -56, stand: 0.145, sunk: 0.055 /* (its feet at the bottom of the hole they make, its breast on the snow over them) */, soft: true }],
    // (It falls away from its bough first and levels out about a metre up: from there on it can be seen from the side, and what it is after cannot see it against the sky.)
    flights: [{ go: GO, sink: SINK, push: PUSH, air: AIR, catch: 0.24, give: 0, dip: -20, leap: [1.25, 64], land: [-1.4, 1.6], reach: 48, lift: [-0.76, 0.60], brake: [-0.10, -0.70], after: 0.62, fold: [4.35, 1.55], wrist: 0.44, down: 0.80, glides: [[0.62, 3.12]], early: 1.5, late: 0.6, deep: 0.45, most: 58, raise: 10 }],
    fly: FLY,
    moves: {
        // (Down at what it hears, a long way off and two and a half under it, and its eyes with its head: they cannot turn. Level as it comes; down at its feet; then round it; down again at what it has, then up at us.)
        pitch: [[1.0, -4, 0.5], [3.95, 0, 0.4], [7.6, 8, 0.4], [9.4, 12, 0.35], [11.2, 15, 0.3], [12.6, 16, 0.4], [L + 1.0, 9, 0.8], [T - 0.9, 16, 0.5], [T - 0.22, 5, 0.26], [T + 0.45, 32, 0.4], [T + 1.45, 3, 0.36], [T + 4.42, 27, 0.42], [T + 5.62, -1, 0.40], [T + 7.6, -3, 0.5]],
        lean: [[7.4, 6, 0.6], [9.2, 16, 0.7], [11.0, 26, 0.6], [T - 0.04, 44, 0.16], [T + 0.89, 26, 0.40], [T + 1.65, -4, 0.8], [T + 4.55, 0, 1.0]], crouch: [[9.2, 0.012, 0.6], [11.0, 0.022, 0.5], /* (It lies where it went in, its weight on what it has; then gathers itself and gets up, in two goes.) */ [T + 0.04, 0.065, 0.14], [T + 0.99, 0.028, 0.35], [T + 1.60, 0.012, 0.5], [T + 4.75, 0, 0.6]],
        fluff: [[4.95, 1.0, 0.5], [6.95, 0.35, 0.8], [9.0, 0, 0.7], [T + 1.7, 0.6, 0.9], [T + 5.4, 0.3, 0.8]], fan: [[T - 0.06, 5, 0.3], [T + 4.6, 1, 1.0]], cock: [[-1, 0, 0.1], [12.45, 26, 0.4], [13.35, 0, 0.35], [T - 0.16, 24, 0.35], [T + 1.6, 14, 0.6]],
        // (Its shoulders go a little way with its head. Over its catch its wings are held out and down like a tent, never quite still: let down, caught up again, their hands after them.)
        twist: [[1.22, 11, 0.80], [4.10, 0, 0.80], [7.92, -4, 0.45], [8.80, 0, 0.45], [T + 1.95, 9, 0.60], [T + 3.12, -7, 0.65], [T + 4.55, 0, 0.7], [T + 5.8, 6, 0.5]],
        flap: [[T + 0.66, -8, 0.42], [T + 1.14, -2, 0.45], [T + 1.75, -20, 0.70], [T + 4.35, 0, 0.8]], tips: [[T + 1.80, -15, 0.75], [T + 4.35, 0, 0.8]],
    },
    flicks: [[5.0, 'fold', -0.07, 0.7], [7.0, 'fold', -0.10, 0.8], [7.1, 'cock', 8, 0.6], [7.35, 'cock', 5, 0.5],
        /* (Gliding, it feels its way: its hands give and come back, its tail tips to it.) */ [L + 1.18, 'tips', 9, 0.55], [L + 1.72, 'tips', -8, 0.50], [L + 1.80, 'cock', 6, 0.55], [L + 2.30, 'tips', 10, 0.45], [L + 2.36, 'cock', -5, 0.50],
        /* (Its wings thrash as it takes hold, and it rocks with them.) */ [T + 0.22, 'crouch', -0.016, 0.30], [T + 0.32, 'lean', -9, 0.38], [T + 0.54, 'crouch', -0.012, 0.34], [T + 0.60, 'lean', 6, 0.45], [T + 0.79, 'tips', -13, 0.42], [T + 1.18, 'tips', 9, 0.44],
        /* (Its feet work at what they hold, one and then the other; a wing gives to it.) */ [T + 2.45, 'side', 0.008, 0.5], [T + 2.50, 'flap', 5, 0.6], [T + 2.95, 'side', -0.007, 0.5], [T + 3.78, 'flap', 4, 0.55], [T + 3.84, 'tips', 7, 0.6],
        [SETTLE[0], 'shrug', 0.017, 0.62], [SETTLE[0] + 0.05, 'crouch', -0.006, 0.6], [SETTLE[1], 'fold-', -0.20, 0.50], [SETTLE[1], 'shrug-', 0.010, 0.42], [SETTLE[1], 'side', 0.006, 0.6], [SETTLE[2], 'fold+', -0.17, 0.46], [SETTLE[2], 'shrug+', 0.008, 0.40], [SETTLE[1] + 0.03, 'cock', 7, 0.6]],
    shakes: [[SHAKE[0], SHAKE[1], 24, OFTEN, RUNS]],
};
// Its head's own turn, right round over its back; quick, then held as only a bird holds it. Its tilt; and its weaving: aside, up and round, to see how what it hears moves against what is behind it.
// (It shuts its eyes as it sets off; it goes a hair too far and comes back to its mark.)
const yaw = keys([0, 12], [0.92, 12], [1.06, 10.5], [1.94, 175.5], [2.20, 172], [3.95, 172], [4.75, 24], [5.3, 6], [7.5, 6], [7.87, -36], [8.07, -34], [8.7, -34], [9.05, -4.5], [9.22, -6], [T - 0.06, -5], [T + 1.78, -5], [T + 2.12, 82], [T + 2.30, 79], [T + 2.98, 79], [T + 3.40, -41], [T + 3.58, -38], [T + 4.40, -38], [T + 4.80, 2], [T + 5.60, 2], [T + 5.98, 53], [T + 6.18, 50.5], [LONG, 50.5]);
const roll = keys([0, 0], [2.35, 0], [2.75, 10], [3.6, 10], [3.95, 0], [9.3, 0], [9.65, -13], [10.2, -13], [10.55, 12], [11.2, 12], [11.5, 0], [T + 7.35, 0], [T + 7.75, -14], [LONG, -14]);
const aside = keys([0, 0], [9.2, 0], [9.62, 0.040], [9.95, 0.040], [10.42, -0.042], [10.72, -0.042], [11.12, 0.022], [11.5, 0], [LONG, 0]), up = keys([0, 0], [0.95, 0], [1.4, 0.006], [2.35, -0.003], [2.75, 0.005], [3.6, 0.005], [3.95, 0.004], [4.75, 0], [9.2, 0], [9.62, 0.012], [10.18, 0.030], [10.42, 0.010], [10.92, -0.016], [11.4, 0.006], [11.8, 0], [T + 1.4, 0], [T + 1.8, 0.020], [T + 4.4, 0.020], [T + 4.8, 0], [T + 5.6, 0], [T + 6.0, 0.018], [LONG, 0.020]), out = keys([0, 0], [9.2, 0], [9.9, 0.014], [10.6, -0.004], [11.1, 0.024], [11.8, 0], [T + 1.4, 0], [T + 1.8, 0.018], [T + 4.8, 0.022], [LONG, 0.022]);
// (At the strike they are open until its feet are all but there.)
const BLINKS = [[0.98, 0.30], [2.95, 0.36], [4.05, 0.26], [5.5, 1.2], [7.6, 0.24], [9.0, 0.24], [T - 0.13, 0.42], [T + 1.80, 0.24], [T + 3.05, 0.26], [T + 5.65, 0.26], [T + 7.0, 0.85]];
export const blink = (t) => { let b = 0; for (const [at, long] of BLINKS) { const u = (t - at) / long; if (u > 0 && u < 1) b = Math.max(b, u < 0.3 ? u / 0.3 : u < 0.55 ? 1 : 1 - (u - 0.55) / 0.45); } return b * b * (3 - 2 * b); };
/** How wide its pupils are: small in the light, open as it hunts. */
export const pupil = keys([0, 0.40], [9.0, 0.40], [9.6, 0.52], [10.0, 0.47], [11.2, 0.60], [T - 0.16, 0.62], [T + 1.8, 0.50], [T + 2.6, 0.40], [LONG, 0.40]);

export function bake() {
    const F = trip(BODY, SPEC), count = Math.round(LONG * RATE) + 1, bones = NAMES.length, all = new Float32Array(count * 16 * bones), one = new Float32Array(16 * bones), track = () => new Float32Array(3 * count), head = track(), chest = track(), feet = track(), shut = new Float32Array(2 * count), fluff = new Float32Array(count);
    const goes = NAMES.map((n) => (n === 'head' || /^(jaw|lid|under)/.test(n) ? 1 : /^neck/.test(n) ? Math.min(1, (+n.slice(4) + 1) / 8) : 0)) /* (all of its turn is done by where its head's rim lies over its neck; as evenly as can be: it is wrung) */.map((u) => 0.6 * u + 0.4 * u * u * (3 - 2 * u));
    for (let k = 0; k < count; k++) {
        const t = k / RATE, s = F.pose(t), c = s.at[OF.head], by = [aside(t), up(t), out(t)], Y = yaw(t) * RAD, R = roll(t) * RAD, co = Math.cos(R), si = Math.sin(R), tip = [co, si, 0, -si, co, 0, 0, 0, 1];
        for (let i = 0; i < bones; i++) { const w = goes[i]; if (!w) continue; const Q = ry((w === 1 ? Y : yaw(t - 0.07 * (1 - w)) * RAD) * w) /* (its nape after its head) */, rolls = w === 1 ? tip : (([c, s]) => [c, s, 0, -s, c, 0, 0, 0, 1])([Math.cos(R * w ** 3), Math.sin(R * w ** 3)]), M = mul(Q, rolls), d = V.sub(s.at[i], c); s.M[i] = mul(M, s.M[i]); s.at[i] = V.add(V.add(c, w === 1 ? [M[0] * d[0] + M[1] * d[1] + M[2] * d[2], M[3] * d[0] + M[4] * d[1] + M[5] * d[2], M[6] * d[0] + M[7] * d[1] + M[8] * d[2]] : d), V.mul(by, w * w * w)) /* (as it reaches aside its shoulders stay under its wings) */; }
        all.set(gone(s, one), k * one.length); head.set(s.at[OF.head], 3 * k); chest.set(s.at[OF.body], 3 * k); feet.set(V.mix(s.at[OF['foot+']], s.at[OF['foot-']], 0.5), 3 * k); shut.set(F.shut(t).map((v) => clamp(v)), 2 * k); fluff[k] = F.fluff(t);
    }
    return { all, count, bones, head, chest, feet, shut, fluff, leave: LEAVE, touch: TOUCH };
}
