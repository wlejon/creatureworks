// The owl's act, as its bones have it: on a snag with its back to us it turns its head right round to look; shakes the snow off; weaves its head to tell how far off a sound is;
// lets itself drop, glides in on it without a stroke, throws its feet ahead of its face and goes in; sits over it with its wings spread; looks up.
// How it flies is motion/trip.js's; what only an owl's neck can do is done here.
import { V, clamp, keys, mul, ry } from '../../bodies/vec.js';
import { trip } from '../../motion/trip.js';
import { BODY, FLY, NAMES, OF, UPRIGHT, gone } from './body.js';

export const LONG = 22, RATE = 120, SNAG = [2.55, 0], ROUND = 0.036, CATCH = 13.2, SHAKE = [5.55, 6.95], OFTEN = 6.4, RUNS = 0.374 /* (its back after its head, its tail after its back, s; not a whole number of swings, or all of it stands still at once) */, GO = 12.35;
/** Its wings shut, it draws its shoulders up and lets them down, and shuffles first one wing and then the other into place: when each is. */
export const SETTLE = [18.42, 19.02, 19.30];
/** What its act is worked out from: when one of them changes it is worked out again. */
export const FROM = ['creatures/owl/motion.js', 'creatures/owl/body.js', 'motion/trip.js', 'motion/perch.js', 'bodies/vec.js'];
const RAD = Math.PI / 180;

export const SPEC = {
    time: LONG, gravity: 9.81, breath: 0.42, heave: 1.0, tailHz: 2.8, tailGive: 0.4, fans: 5, clear: 0.12, trim: 3.6,
    perches: [{ at: [SNAG[0] - ROUND, SNAG[1]], round: ROUND, lean: -UPRIGHT, sag: 0.028, hz: 1.9 }, { at: [0, CATCH], lean: -56, stand: 0.145, sunk: 0.055 /* (its feet at the bottom of the hole they make, its breast on the snow over them) */, soft: true }],
    flights: [{ go: GO, sink: 0.38, push: 0.28, air: 2.75, catch: 0.24, give: 0, dip: -20, leap: [1.25, 64], land: [-1.6, 1.6], reach: 42, lift: [-0.75, 0.35], brake: [0.55, -0.70], after: 0.62, fold: [1.12, 1.60], wrist: 0.44, down: 0.75, glides: [[0.45, 2.35]], early: 1.5, late: 0.6, deep: 0.45, most: 58, raise: 10 }],
    fly: FLY,
    moves: {
        // (Down at what it hears, thirteen metres off and two and a half under it, and its eyes with its head: they cannot turn. Level as it comes; down at its feet, then up at us.)
        pitch: [[1.0, -4, 0.5], [3.95, 0, 0.4], [7.6, 8, 0.4], [9.4, 12, 0.35], [11.2, 15, 0.3], [12.6, 14, 0.4], [14.2, 14, 0.8], [15.5, 4, 0.3], [16.25, 32, 0.4], [17.9, 2, 0.32], [20.4, -3, 0.5]],
        lean: [[7.4, 6, 0.6], [9.2, 16, 0.7], [11.0, 26, 0.6], [15.72, 44, 0.16], [16.65, 30, 0.35], [17.3, 0, 0.75]], crouch: [[9.2, 0.012, 0.6], [11.0, 0.022, 0.5], /* (It lies where it went in, its weight on what it has; then gathers itself and gets up, in two goes.) */ [15.80, 0.065, 0.14], [16.75, 0.025, 0.35], [17.35, 0, 0.55]],
        fluff: [[4.95, 1.0, 0.5], [6.95, 0.35, 0.8], [9.0, 0, 0.7], [18.9, 0.5, 1.0]], fan: [[15.7, 5, 0.3], [18.4, 1, 0.8]], cock: [[-1, 0, 0.1], [12.45, 26, 0.4], [13.35, 0, 0.35], [15.6, 24, 0.35]],
        // (Its shoulders go a little way with its head. Over its catch its wings are never still: let down, caught up again, their hands after them.)
        twist: [[1.22, 11, 0.80], [4.10, 0, 0.80], [7.92, -4, 0.45], [8.80, 0, 0.45], [17.72, 6, 0.55]], flap: [[16.42, -6, 0.42], [16.90, 1, 0.45], [17.4, 0, 0.6]],
    },
    flicks: [[5.0, 'fold', -0.07, 0.7], [7.0, 'fold', -0.10, 0.8], [7.1, 'cock', 8, 0.6], [7.35, 'cock', 5, 0.5], /* (its wings thrash as it takes hold, and it rocks with them) */ [15.98, 'crouch', -0.016, 0.30], [16.08, 'lean', -9, 0.38], [16.30, 'crouch', -0.012, 0.34], [16.36, 'lean', 6, 0.45], [16.55, 'tips', -13, 0.42], [16.94, 'tips', 9, 0.44], [SETTLE[0], 'shrug', 0.017, 0.62], [SETTLE[0] + 0.05, 'crouch', -0.006, 0.6], [SETTLE[1], 'fold-', -0.20, 0.50], [SETTLE[1], 'shrug-', 0.010, 0.42], [SETTLE[1], 'side', 0.006, 0.6], [SETTLE[2], 'fold+', -0.17, 0.46], [SETTLE[2], 'shrug+', 0.008, 0.40], [19.05, 'cock', 7, 0.6]],
    shakes: [[SHAKE[0], SHAKE[1], 24, OFTEN, RUNS]],
};
// Its head's own turn, right round over its back; quick, then held as only a bird holds it. Its tilt; and its weaving: aside, up and round, to see how what it hears moves against what is behind it.
// (It shuts its eyes as it sets off; it goes a hair too far and comes back to its mark.)
const yaw = keys([0, 12], [0.92, 12], [1.06, 10.5], [1.94, 175.5], [2.20, 172], [3.95, 172], [4.75, 24], [5.3, 6], [7.5, 6], [7.87, -36], [8.07, -34], [8.7, -34], [9.05, -4.5], [9.22, -6], [15.7, -5], [17.55, -5], [18.0, 65.5], [18.22, 63], [LONG, 63]);
const roll = keys([0, 0], [2.35, 0], [2.75, 10], [3.6, 10], [3.95, 0], [9.3, 0], [9.65, -13], [10.2, -13], [10.55, 12], [11.2, 12], [11.5, 0], [19.2, 0], [19.6, -14], [LONG, -14]);
const aside = keys([0, 0], [9.2, 0], [9.62, 0.040], [9.95, 0.040], [10.42, -0.042], [10.72, -0.042], [11.12, 0.022], [11.5, 0], [LONG, 0]), up = keys([0, 0], [0.95, 0], [1.4, 0.006], [2.35, -0.003], [2.75, 0.005], [3.6, 0.005], [3.95, 0.004], [4.75, 0], [9.2, 0], [9.62, 0.012], [10.18, 0.030], [10.42, 0.010], [10.92, -0.016], [11.4, 0.006], [11.8, 0], [17.55, 0], [17.95, 0.016], [LONG, 0.020]), out = keys([0, 0], [9.2, 0], [9.9, 0.014], [10.6, -0.004], [11.1, 0.024], [11.8, 0], [17.55, 0], [17.95, 0.022], [LONG, 0.022]);
const BLINKS = [[0.98, 0.30], [2.95, 0.36], [4.05, 0.26], [5.5, 1.2], [7.6, 0.24], [9.0, 0.24], [15.32, 0.55], [17.6, 0.24], [18.7, 0.60], [20.6, 0.85]];
export const blink = (t) => { let b = 0; for (const [at, long] of BLINKS) { const u = (t - at) / long; if (u > 0 && u < 1) b = Math.max(b, u < 0.3 ? u / 0.3 : u < 0.55 ? 1 : 1 - (u - 0.55) / 0.45); } return b * b * (3 - 2 * b); };
/** How wide its pupils are: small in the light, open as it hunts. */
export const pupil = keys([0, 0.40], [9.0, 0.40], [9.6, 0.52], [10.0, 0.47], [11.2, 0.60], [15.6, 0.62], [17.8, 0.50], [18.4, 0.38], [LONG, 0.40]);

export function bake() {
    const F = trip(BODY, SPEC), count = LONG * RATE + 1, bones = NAMES.length, all = new Float32Array(count * 16 * bones), one = new Float32Array(16 * bones), track = () => new Float32Array(3 * count), head = track(), chest = track(), feet = track(), shut = new Float32Array(2 * count), fluff = new Float32Array(count);
    const goes = NAMES.map((n) => (n === 'head' || /^(jaw|lid|under)/.test(n) ? 1 : /^neck/.test(n) ? Math.min(1, (+n.slice(4) + 1) / 8) : 0)) /* (all of its turn is done by where its head's rim lies over its neck; as evenly as can be: it is wrung) */.map((u) => 0.6 * u + 0.4 * u * u * (3 - 2 * u));
    for (let k = 0; k < count; k++) {
        const t = k / RATE, s = F.pose(t), c = s.at[OF.head], by = [aside(t), up(t), out(t)], Y = yaw(t) * RAD, R = roll(t) * RAD, co = Math.cos(R), si = Math.sin(R), tip = [co, si, 0, -si, co, 0, 0, 0, 1];
        for (let i = 0; i < bones; i++) { const w = goes[i]; if (!w) continue; const Q = ry((w === 1 ? Y : yaw(t - 0.07 * (1 - w)) * RAD) * w) /* (its nape after its head) */, rolls = w === 1 ? tip : (([c, s]) => [c, s, 0, -s, c, 0, 0, 0, 1])([Math.cos(R * w ** 3), Math.sin(R * w ** 3)]), M = mul(Q, rolls), d = V.sub(s.at[i], c); s.M[i] = mul(M, s.M[i]); s.at[i] = V.add(V.add(c, w === 1 ? [M[0] * d[0] + M[1] * d[1] + M[2] * d[2], M[3] * d[0] + M[4] * d[1] + M[5] * d[2], M[6] * d[0] + M[7] * d[1] + M[8] * d[2]] : d), V.mul(by, w * w * w)) /* (as it reaches aside its shoulders stay under its wings) */; }
        all.set(gone(s, one), k * one.length); head.set(s.at[OF.head], 3 * k); chest.set(s.at[OF.body], 3 * k); feet.set(V.mix(s.at[OF['foot+']], s.at[OF['foot-']], 0.5), 3 * k); shut.set(F.shut(t).map((v) => clamp(v)), 2 * k); fluff[k] = F.fluff(t);
    }
    const [f] = SPEC.flights, leave = f.go + f.sink + f.push; return { all, count, bones, head, chest, feet, shut, fluff, leave, touch: leave + f.air };
}
