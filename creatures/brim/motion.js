// What the two of them do, worked out whole: bake() -> the bones of the great one and of the small one, their collars, and the drops, 60 a second.
//   They come over the stone to where it drips, and the small one lies down: it is out of light. The great one looks up. The first drop falls on its brow. It draws in; looks out again; stands up as tall as it can,
//   opens its collar, and holds still; catches the second; shuts over it and drinks, and the light goes down it and stands in its fingers. Then it bows to the small one and gives it the drop.
// A body without bones: it goes on its sole along a way over the stone, and what of it is off the stone is a curve said by few numbers (from which link on it is lifted, how steep it stands, which way its head looks), each link
// longer and thinner or shorter and thicker by the same flesh. Its fingers, its feelers and its collar are chains (motion/chains.js).
import { ONE, V, about, clamp, euler, keys, mul, rx, ry, rz, smooth, swing, turn } from '../../bodies/vec.js';
import { LID } from '../../bodies/eyes.js';
import { chains } from '../../motion/chains.js';
import { follow } from '../../motion/weight.js';
import { AT, AXES, EYE, FEEL, FINGERS, HEAD, JOINTS, LINKS, MID, NAMES, NAPE, OF, RAY, RAYS, SOLE, SPAN, STALK, STEP, TAIL, UP, along } from './body.js';
import { GROUND, LEVEL, NORMAL, TIP, falls } from './ground.js';
export { GROUND };
export const LONG = 37, RATE = 60, FROM = ['creatures/brim/motion.js', 'creatures/brim/body.js', 'creatures/brim/ground.js', 'motion/chains.js', 'motion/weight.js', 'bodies/vec.js', 'bodies/eyes.js'];
const D = Math.PI / 180, mix = (a, b, t) => a + (b - a) * t, bell = (a, b, t, e = 0.35) => smooth(a, a + e * (b - a), t) * smooth(b, b - e * (b - a), t);

// ── When what happens ────────────────────────────────────────────────────────
export const WHEN = { there: 4.4, down: 5.0, touch: 6.5, up: 8.3, falls: 11.30, peeps: 13.3, stands: 15.3, open: 17.4, falls2: 21.40, rolls: 22.15, sips: 23.25, shuts: 23.5, drinks: 24.35, lit: 24.7, bows: 27.6, gives: 30.3, small: 30.9 };
/** How a drop falls (m/s2: slower than it would, by as much as so small a thing is filmed slow), and how high up each lands: where the bodies are then. */
export const DOWNWARD = 4.0, LANDS = [0.138, 0.147];
const FALL = (h) => Math.sqrt(2 * h / DOWNWARD);
export const HIT1 = WHEN.falls + FALL(TIP[1] - LANDS[0]), HIT2 = WHEN.falls2 + FALL(TIP[1] - LANDS[1]);
/** When the first one strikes it: till then it knows nothing. */
const HURT = HIT1;
/** How far out on the petal the second lies when it bends down to it (0 its root, 1 its edge). */
const REST = 0.60, FELL = 0.84;
/** How big the drop is that falls (m, half), and how much smaller the one it gives. */
export const DROP = 0.0046, GIFT = 0.0034;
/** For what is heard of them (sound/touched.js): wet stone under both; what drips, on it and into the pool; and a cave, that is long in giving back what is heard in it. */
export const MADE = () => 'rock', ALSO = [{ who: 'small', size: 0.42 }], DROPS = [...[HIT1, HIT2].map((t, i) => ({ t, at: [0, LANDS[i], 0], r: DROP, from: TIP[1] - LANDS[i], on: 'skin' })), ...falls(LONG).map(({ x, z, t }) => ({ t, at: [x, LEVEL, z], r: 0.8 * DROP, from: TIP[1] - LEVEL, on: 'water' }))];
export const PLACE = { around: [['wind', 20, 0], ['stream', 22, 0.4]] /* (what made it still runs, somewhere) */, space: { gone: 2.2, about: 0.30 } };
const S = (quick, loose, ...K) => follow(keys(...K), { time: LONG, quick, loose });

// ── What each does ───────────────────────────────────────────────────────────
/** The way: how far aside it is at each x. */
const lane = (x) => -0.20 * smooth(-0.30, -1.0, x) ** 1.2;
const GREAT = {
    key: 'great', size: 1, eyes: 1, head: 1, lane: (x) => lane(x), seed: 3,
    /** Where its tail's end is along the way (m); how fast it creeps, 0..1. */
    tail: S(1.2, 1, [0, -0.500], [0.8, -0.450], [3.6, -0.272], [4.5, -0.252], [6, -0.250], [7.7, -0.248], [10.0, -0.176], [10.8, -0.174], [HURT + 0.2, -0.174], [15.0, -0.172], [17.2, -0.156], [18.0, -0.155], [27.3, -0.155], [29.4, -0.166], [LONG, -0.162]), creeps: keys([0, 1], [3.4, 1], [4.6, 0], [7.6, 0], [8.2, 1], [9.7, 1], [10.6, 0], [15.0, 0], [15.5, 0.8], [16.9, 0.8], [17.6, 0], [LONG, 0]),
    /** From which link on it is lifted; how steep that stands (deg); how steep its head looks; how far round the neck goes (deg, to its left); how far its head beyond that; how it tilts. */
    lift: S(1.4, 0.9, [0, 13.6], [4.2, 13.2], [5.6, 11.5], [7.6, 11.5], [8.6, 12.0], [HURT,11.6], [HURT + 0.45, 15.5], [12.9, 15.5], [14.4, 13], [15.6, 12], [18.2, 9.2], [23.4, 9.0], [26.4, 10.5], [28.6, 9.6], [31, 9.6], [33, 11], [LONG, 11]),
    steep: S(1.3, 0.75, [0, 34], [2.0, 28], [4.2, 36], [5.4, 52], [6.4, 38], [7.2, 42], [8.6, 62], [10.4, 74], [HURT,76], [HURT + 0.35, 20], [12.8, 16], [14.4, 40], [15.1, 30], [15.75, 13], [16.05, 14], [16.7, 58], [18.4, 96], [21.4, 99], [21.62, 96], [22.4, 97], [23.6, 92], [25.6, 84], [27.2, 70], [28.8, 54], [30.0, 42], [31.1, 43], [32.6, 70], [LONG, 76]),
    gaze: S(1.7, 0.72, [0, 6], [2.2, -4], [3.6, 12], [4.6, 0], [5.6, -34], [6.5, -44], [7.5, -34], [8.7, 34], [10.2, 38], [HURT, 40], [HURT + 0.24, -14], [12.7, -20], [13.4, -6], [14.2, 34], [15.0, 20], [15.8, 2], [16.4, 26], [18.2, 72], [21.5, 76], [22.2, 58], [23.05, 8], [23.5, 12], [24.15, 74], [24.5, 78], [25.4, 44], [26.8, 24], [28.0, -10], [29.3, -36], [30.1, -44], [31.0, -42], [32.2, -18], [34.2, 20], [35.2, 34], [36.3, -14], [LONG, -20]),
    /** (How far the root of its collar goes with its head: little, when it bends down to what lies in its collar.) */
    bend: keys([0, 0.72], [21.9, 0.72], [22.8, 0.06], [23.5, 0.08], [24.2, 0.72], [LONG, 0.72]),
    /** How far its head is drawn down into the root of its collar. */
    tuck: S(2, 0.8, [0, 0], [HURT, 0], [HURT + 0.2, 0.55], [12.9, 0.5], [13.8, 0], [23.5, 0], [24.1, 1], [25.1, 1], [26.0, 0], [LONG, 0]),
    round: S(1.2, 0.8, [0, 10], [1.6, -12], [3.2, 9], [4.6, -20], [5.8, -78], [7.4, -76], [8.7, -10], [10, 0], [14.0, 0], [15.0, 10], [16.4, -6], [18.2, 0], [27.0, 0], [28.9, -134], [31.4, -139], [33.2, -72], [34.7, -30], [35.3, -34], [36.3, -104], [LONG, -112]),
    turn: S(1.8, 0.75, [0, -6], [1.8, 12], [3.4, -10], [4.6, -20], [5.8, -26], [7.4, -20], [8.5, 0], [13.3, 0], [13.7, -14], [14.3, 10], [15.0, 0], [26.2, 0], [27.4, -26], [29.0, -12], [31.5, -10], [33.2, 8], [LONG, 6]),
    tilt: S(1.8, 0.7, [0, 0], [5.4, 0], [6.3, -14], [7.4, -8], [8.6, 0], [9.6, 7], [10.6, 2], [13.2, 0], [13.6, 12], [14.4, -10], [15.2, 0], [25.4, 0], [27.0, 10], [29.0, -6], [31.6, -12], [33.0, 4], [LONG, 8]),
    /** How long its neck is drawn, and its foot (1: as made). */
    neck: S(1.6, 0.62, [0, 1.05], [4.4, 1.0], [6.2, 1.10], [8.6, 1.02], [10.6, 1.14], [HURT,1.16], [HURT + 0.25, 0.62], [12.7, 0.60], [13.5, 0.78], [14.5, 1.02], [15.2, 0.84], [15.85, 0.60], [16.1, 0.62], [16.9, 1.04], [18.6, 1.27], [21.4, 1.32], [21.6, 1.24], [22.4, 1.28], [23.6, 1.16], [24.3, 1.05], [25.2, 1.16], [27.0, 1.06], [29.0, 1.12], [31.0, 1.10], [32.4, 1.05], [LONG, 1.10]),
    foot: S(1.4, 0.8, [0, 1.05], [4.6, 1.0], [HURT,1.0], [HURT + 0.3, 0.84], [13, 0.86], [14.6, 1.0], [15.9, 0.82], [17.0, 1.0], [18.5, 0.93], [23, 0.93], [26, 1.0], [LONG, 1.0]),
    /** Its stalks, left and right (1: as made; small: drawn in); how far it opens its mouth. */
    stalks: [S(2.6, 0.62, [0, 1.12], [4.6, 1.1], [6.3, 0.96], [7.6, 0.98], [8.4, 1.25], [10.4, 1.38], [HURT,1.40], [HURT + 0.12, 0.30], [13.9, 0.32], [14.35, 1.22], [15.4, 1.15], [18, 1.35], [21.4, 1.42], [22.8, 1.25], [23.35, 1.0], [24.1, 0.20], [25.2, 0.20], [26.1, 1.05], [27.2, 1.2], [29.4, 1.0], [32.2, 1.1], [34.6, 1.35], [LONG, 1.35]), S(2.6, 0.62, [0, 1.08], [4.6, 1.1], [6.3, 0.94], [7.6, 1.0], [8.5, 1.25], [10.4, 1.36], [HURT,1.40], [HURT + 0.12, 0.28], [WHEN.peeps - 0.1, 0.30], [WHEN.peeps + 0.4, 1.16], [15.4, 1.12], [18, 1.33], [21.4, 1.42], [22.8, 1.25], [23.35, 1.0], [24.1, 0.20], [25.3, 0.20], [26.2, 1.05], [27.2, 1.2], [29.4, 1.0], [32.2, 1.1], [34.6, 1.33], [LONG, 1.33])],
    gape: S(2.4, 0.7, [0, 0.02], [8.8, 0.0], [10.6, 0.25], [HURT,0.35], [HURT + 0.15, 0], [17.5, 0.05], [21.6, 0.40], [22.5, 0.45], [23.0, 0.95], [23.4, 0.9], [23.6, 0.1], [23.9, 0.0], [28.6, 0], [29.4, 0.40], [30.45, 0.62], [30.8, 0.2], [31.4, 0.05], [LONG, 0.05]),
    /** Its collar: 0 laid back along it, 1 open, 2 shut over its head. */
    collar: S(1.3, 0.75, [0, 0.10], [4.6, 0.12], [6.4, 0.22], [8.0, 0.12], [10.6, 0.34], [HURT,0.38], [HURT + 0.18, 0.0], [14.0, 0.0], [15.6, 0.12], [16.6, 0.26], [17.4, 0.40], [18.9, 0.96], [19.6, 1.0], [22.5, 1.0], [23.4, 1.02], [24.1, 1.86], [24.9, 1.90], [26.2, 0.80], [27.6, 0.34], [29.6, 0.26], [31.2, 0.30], [33.6, 0.55], [LONG, 0.62]),
    lid: (t) => { let b = 0.10; for (const a of [1.3, 3.7, 7.3, 9.2, 14.55, 16.6, 19.9, 26.35, 28.6, 32.6, 35.2]) b = Math.max(b, bell(a, a + 0.24, t, 0.42)); return Math.max(b, 0.42 * bell(5.4, 7.9, t, 0.25), bell(HURT + 0.03, 14.15, t, 0.05) * (1 - 0.45 * bell(WHEN.peeps, 14.4, t, 0.2)), bell(23.5, 25.7, t, 0.14), 0.26 * bell(29.5, 32.4, t, 0.25)); },
    lidR: (t) => (t > HURT + 0.03 && t < 14.4 ? bell(HURT + 0.03, WHEN.peeps + 0.35, t, 0.06) : null),
    /** What it looks at. */
    looks: (t, w) => { const a = w.small, tip = [0, 0.49, 0]; if (t < 3.2) return [0.10, 0.09 + 0.05 * Math.sin(1.7 * t), 0.04 * Math.sin(1.1 * t)]; if (t < 4.4) return tip; if (t < 7.9) return a; if (t < HURT + 0.05) return tip; if (t < 13.9) return [0.5, 0.25, 0.7]; if (t < 14.7) return a; if (t < WHEN.falls2) return tip; if (t < 25.9) return w.bead; if (t < 33.6) return a; if (t < 35.3) return tip; return a; },
    breath: keys([0, 0.32], [15, 0.36], [18.6, 0.20], [21.4, 0.05], [22.6, 0.4], [26, 0.42], [30, 0.30], [LONG, 0.28]), breathes: keys([0, 1], [18.4, 1], [19.6, 0.35], [22.0, 0.3], [25.3, 1.9], [28, 1.2], [LONG, 1]),
    shakes: (t) => bell(14.62, 15.35, t, 0.25) + 0.12 * bell(19.4, 21.9, t, 0.3),
};
const LITTLE = {
    key: 'small', size: 0.42, eyes: 1.24, head: 1.20, lane: (x) => lane(x) + 0.089 - 0.021 * smooth(-0.24, -0.5, x), seed: 11,
    tail: S(1.2, 1, [0, -0.405], [0.9, -0.388], [1.7, -0.330], [2.5, -0.300], [3.4, -0.236], [4.1, -0.208], [4.7, -0.190], [5.4, -0.186], [28.0, -0.186], [28.9, -0.189], [30.0, -0.187], [31.4, -0.187], [33.4, -0.180], [LONG, -0.178]), creeps: keys([0, 0.7], [0.9, 0.5], [1.5, 1], [2.3, 0.5], [3.0, 1], [4.3, 0.7], [5.0, 0], [27.9, 0], [28.3, 1], [29.0, 0.6], [29.6, 1], [30.3, 0], [31.4, 0], [32, 0.4], [33.4, 0], [LONG, 0]),
    lift: S(1.3, 0.9, [0, 14.5], [4.4, 14.5], [5.4, 16], [6.4, 15.5], [27.6, 15.5], [29.4, 11.8], [31.2, 11.2], [32.6, 11], [LONG, 10.5]),
    steep: S(1.2, 0.8, [0, 20], [1.2, 12], [2.2, 24], [3.4, 14], [4.4, 18], [5.3, 1], [6.4, 1], [6.9, 14], [7.5, 8], [8.7, 26], [9.7, 24], [10.6, 0], [27.8, 0], [28.6, 14], [29.5, 48], [30.3, 62], [31.2, 60], [32.2, 78], [33.6, 82], [35.6, 86], [36.5, 66], [LONG, 64]),
    gaze: S(1.5, 0.75, [0, 0], [1.2, -10], [2.2, 6], [3.4, -10], [4.4, -6], [5.3, -12], [6.4, -10], [7.0, 16], [7.7, 6], [8.7, 34], [9.6, 30], [10.7, -11], [27.6, -11], [28.6, 12], [29.6, 26], [30.6, 28], [31.4, 22], [32.6, 44], [34.4, 58], [LONG, 62]),
    round: S(1.1, 0.8, [0, 6], [2, -6], [4.4, 10], [5.4, 14], [27.6, 14], [29.2, 6], [31.4, 6], [33.4, 14], [LONG, 20]), turn: S(1.6, 0.8, [0, 0], [5.4, 0], [6.6, 0], [7.1, 16], [8.4, 4], [27.8, 4], [28.7, 14], [30, 2], [32, 4], [34, -6], [LONG, -6]), tilt: S(1.5, 0.8, [0, 0], [4.4, 0], [5.5, 16], [27.8, 16], [29.2, 6], [31.2, 0], [32.4, -12], [33.6, 8], [LONG, 0]),
    neck: S(1.5, 0.7, [0, 1.0], [1.2, 0.86], [2.0, 1.12], [2.8, 0.88], [3.6, 1.10], [4.4, 0.92], [5.4, 0.90], [28, 0.90], [29.6, 1.30], [30.6, 1.36], [31.3, 1.06], [32.2, 1.28], [33.4, 1.12], [LONG, 1.18]), foot: S(1.3, 0.8, [0, 1.0], [1.2, 1.08], [2.0, 0.90], [2.8, 1.08], [3.6, 0.92], [4.6, 1.0], [5.6, 1.04], [30, 1.02], [32, 0.94], [LONG, 0.96]),
    stalks: [0, 1].map((i) => S(2.2, 0.6, [0, 0.86], [4.4, 0.8], [5.4, 0.50], [6.5, 0.50], [7.0, 0.76], [7.6, 0.70], [8.7, 1.05], [9.7, 1.0], [10.6, 0.48], [27.8, 0.48], [28.6 + 0.12 * i, 0.72], [30.4, 0.86], [31.2 + 0.1 * i, 0.80], [31.9 + 0.2 * i, 1.35], [33, 1.22], [LONG, 1.3])),
    gape: S(2.2, 0.7, [0, 0.03], [28.8, 0.05], [29.8, 0.7], [30.4, 0.95], [30.8, 0.5], [31.1, 0], [LONG, 0]), collar: S(1.6, 0.6, [0, 0.03], [30.9, 0.03], [31.6, 0.10], [32.3, 0.95], [33.2, 0.82], [35, 0.94], [LONG, 0.98]),
    lid: (t) => { let b = 0; for (const a of [0.7, 2.7, 4.1, 31.25, 33.0, 35.6]) b = Math.max(b, bell(a, a + 0.22, t, 0.42)); return Math.max(b, keys([0, 0.34], [4.2, 0.45], [5.3, 0.93], [6.7, 0.93], [7.0, 0.42], [7.7, 0.55], [8.5, 0.24], [9.8, 0.34], [10.7, 0.93], [28.1, 0.93], [28.7, 0.5], [30.2, 0.36], [30.7, 0.95], [31.3, 0.95], [31.6, 0.04], [LONG, 0.04])(t)); }, lidR: () => null,
    looks: (t, w) => (t < 4.6 ? [0.2, 0.05, 0.10] : t > 7.9 && t < 10.2 ? [0, 0.49, 0] : t < 32.7 ? w.great : t < 34 || t > 35.6 ? w.great : [0, 0.49, 0]), breath: keys([0, 0.5], [5, 0.34], [30, 0.36], [31, 0.6], [LONG, 0.45]), breathes: keys([0, 1], [5, 1.5], [30, 1.2], [LONG, 1]), shakes: (t) => 0.7 * bell(32.35, 32.85, t, 0.25),
};
/** How far each one's collar is open (0 laid back, 1 open, 2 shut over its head). */
export const opened = (who, t) => clamp((who === 'great' ? GREAT : LITTLE).collar(t), 0, 2);

// ── How it lies and stands ───────────────────────────────────────────────────
/** What it swallows, on its way down it: how much thicker link i is for it. */
const GULPS = { great: [23.62, 24.40], small: [WHEN.small + 0.05, WHEN.small + 0.75] };
const gulp = (who, t, i) => GULPS[who.key].reduce((s, t0, k) => { const u = (t - t0) / 1.25; return u < 0 || u > 1 ? s : s + [0.34, 0.20][k] * Math.sin(Math.PI * u) ** 0.5 * Math.exp(-(((i - mix(LINKS + 0.5, 9, u)) / 1.35) ** 2)); }, 1);
/** One of them at t, in lengths of its own (the world by its size): { R (its turn), M (its turn and how it is drawn out), P } a bone. */
function pose(who, t, at) {
    const R = [], M = [], P = [], z = who.size, floor = (x, y) => GROUND(x * z, y * z) / z, n = LINKS, lift = who.lift(t), A = who.steep(t) * D, H = who.gaze(t) * D, bend = who.bend?.(t) ?? 0.72, tuck = who.tuck?.(t) ?? 0, B = mix(A, H, bend), Y = who.round(t) * D, set = (b, r, m, p) => { R[b] = r; M[b] = m; P[b] = p; };
    const sh = 0.8 * who.shakes(t) * Math.sin(2 * Math.PI * 5.2 * t), breath = who.breathes(t) * Math.sin(2 * Math.PI * breathed(who, t)), drawnOut = (m, g, e) => [m[0] * g, m[1] * g, m[2] * e, m[3] * g, m[4] * g, m[5] * e, m[6] * g, m[7] * g, m[8] * e];
    // How long each link is: its neck and its foot by their keys, with waves that go forward along its sole as it creeps.
    const E = Array.from({ length: n }, (_, i) => mix(who.foot(t), who.neck(t), smooth(lift - 3, lift + 3, i)) * (1 + 0.17 * who.creeps(t) * Math.sin(2 * Math.PI * (i / 7 - 1.25 * t)) * smooth(lift + 2, lift - 4, i)) * (i === n - 1 ? 1 - 0.55 * tuck : 1));
    let q = who.tail(t) / z, at0 = null, dir = null; const laneOf = (x) => who.lane(x * z) / z, heading = (x) => Math.PI / 2 - Math.atan((laneOf(x + 0.02) - laneOf(x - 0.02)) / 0.04), first = Math.max(2, Math.min(n - 2, lift));
    for (let i = 0; i < n; i++) {
        const e = E[i], thick = Math.min(1.45, e ** -0.55) * gulp(who, t, i) * (1 + 0.045 * breath * smooth(2, 8, i) * smooth(21, 16, i)), long = STEP * e, u = clamp((i - first) / (n - 1 - first)), up = smooth(first - 1.5, first + 0.5, i), mid = q + 0.5 * long, y = heading(mid), N = NORMAL(mid * z, laneOf(mid) * z), f = [Math.sin(y), 0, Math.cos(y)], slope = Math.asin(clamp(-(N[0] * f[0] + N[2] * f[2]) / Math.hypot(N[1], N[0] * f[0] + N[2] * f[2]), -1, 1)), side = [Math.cos(y), 0, -Math.sin(y)], roll = -Math.asin(clamp(V.dot(N, side), -1, 1));
        // (Stood up tall it is no post: its belly forward, its neck back.)
        let pitch = slope, yaw = y; if (i > first) { pitch = slope * (1 - smooth(0, 0.4, u)) - 0.26 * Math.sin(2 * Math.PI * clamp(1.15 * u)) * smooth(60, 95, A / D) * (1 + 0.25 * Math.sin(0.9 * t)) + A * smooth(-0.02, 0.42, u) + (B - A) * smooth(0.50, 1.02, u) + (i === n - 1 ? 0.5 * (H - B) * smooth(0.72, 0.06, bend) : 0); yaw = y + Y * smooth(0, 0.75, u) + 0.05 * sh * u; }
        // (Off the stone it is round, not flat: narrower across, and deeper.)
        const slim = 1 - 0.24 * smooth(first, first + 2.5, i) * smooth(20, 16, i), rounder = (m) => m.map((v, j) => v * [slim, 1 + 0.5 * (1 - slim), 1][j % 3]);
        // (Stood up, it holds on: the last of its foot that is down spreads, and is pressed flat. And as it creeps each part of its sole is lifted as it goes forward, and set down.)
        const grip = smooth(34, 80, A / D) * Math.exp(-(((i - first + 2.2) / 2.6) ** 2)), gripped = (m) => m.map((v, j) => v * [1 + 0.34 * grip, 1 - 0.20 * grip, 1][j % 3]), step = 0.0016 * who.creeps(t) * Math.max(0, Math.sin(2 * Math.PI * (i / 7 - 1.25 * t) + 0.6)) * smooth(lift + 1, lift - 3, i) * smooth(0, 3, i);
        const r = euler(-pitch, yaw, roll * (1 - up)), way = turn(r, [0, 0, 1]); if (i <= first) { const p = [mid, floor(mid, laneOf(mid)) + MID * thick * (1 - 0.20 * grip) + step, laneOf(mid)]; set(i, r, gripped(drawnOut(r, thick, e)), p); at0 = V.add(p, V.mul(way, 0.5 * long)); } else { const p = V.add(at0, V.mul(way, 0.5 * long)); set(i, r, rounder(drawnOut(r, thick, e)), p); at0 = V.add(p, V.mul(way, 0.5 * long)); }
        q += long; dir = [pitch, yaw];
    }
    // Its head. (Drawn in, its neck being short, it is thicker, and it sits down on it.)
    const head = mul(euler(-H - 0.012 * breath, dir[1] + who.turn(t) * D, who.tilt(t) * D + 0.22 * sh), ONE), k = who.head * (1 - 0.10 * tuck), h = V.add(at0, V.mul(turn(euler(-dir[0], dir[1], 0), [0, 0, 1]), -0.006 * tuck)), on = (p) => V.add(h, V.mul(turn(head, V.sub(p, [0, MID, NAPE])), k)), g = who.gape(t); set(HEAD, head, head.map((v) => v * k), h);
    for (const [b, a, p] of [['lipup', -0.42 * g, [0, 0.0108, 0.101]], ['lipdown', 0.62 * g, [0, 0.0088, 0.099]]]) { const r = mul(head, rx(a)); set(OF[b], r, r.map((v) => v * k), on(p)); }
    // Its eyes: each stalk leans to what it looks at and is as long as it lets it be; the cup turns some of the way there, the ball the rest.
    [1, -1].forEach((s, i) => {
        const c = s > 0 ? '+' : '-', far = ([x, y2, z2]) => [x * s, y2, z2], ext = who.stalks[i](t) * (s > 0 ? 1 : 1), base = far(STALK[0]), v0 = V.sub(far(EYE.at), base), l0 = V.len(v0), d0 = V.mul(v0, 1 / l0), rough = on(V.add(base, V.mul(v0, ext))), want = V.unit(V.sub(at.map((v) => v / z), rough)), local = [0, 1, 2].map((e) => head[e] * want[0] + head[3 + e] * want[1] + head[6 + e] * want[2]), w0 = far(EYE.way);
        const near = (a, b, most) => { const c2 = clamp(V.dot(a, b), -1, 1), an = Math.acos(c2); if (an < 1e-4) return [ONE, 0]; const ax = V.unit(V.cross(a, b)); return [ax, Math.min(most, an)]; }, [ax, an] = near(w0, local, 1.75), some = (f) => (an ? about(ax, an * f) : ONE), lean = mul(about(V.unit(V.add(V.cross(d0, local), [1e-6, 0, 0])), 0.34 * V.len(V.cross(d0, local)) * smooth(0.5, 1, ext)), ONE), d = turn(lean, d0), sway = [0.0006 * Math.sin(2.1 * t + 2 * i), 0, 0.0006 * Math.sin(1.7 * t + i)];
        const cupAt = V.add(base, V.add(V.mul(d, l0 * ext), sway)), cup = mul(head, some(0.62)), eye = mul(head, some(1)), drawn = (r) => { /* longer along its own way, and thinner */ const f = ext, g2 = Math.min(1.5, f ** -0.4), m = new Array(9); for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) m[3 * a + b] = (a === b ? g2 : 0) + (f - g2) * d0[a] * d0[b]; return mul(r, m); }, stalk = mul(head, lean), one = V.sub(far(STALK[1]), base), midway = V.add(base, turn(lean, V.mul(one, ext)));
        set(OF[`stalk${c}0`], stalk, drawn(stalk).map((v) => v * k), on(base)); const bent = mul(head, mul(some(0.25), lean)); set(OF[`stalk${c}1`], bent, drawn(bent).map((v) => v * k), on(midway)); const e2 = k * who.eyes / 1.0 * mix(0.74, 1, smooth(0.2, 0.8, ext)); set(OF[`cup${c}`], cup, cup.map((v) => v * e2), on(cupAt)); set(OF[`eye${c}`], eye, eye.map((v) => v * e2), on(cupAt));
        const shut = (s < 0 ? who.lidR(t) : null) ?? who.lid(t), lid = mul(cup, about(AXES[i], LID * (1.52 * shut - 0.52))); set(OF[`lid${c}`], lid, lid.map((v) => v * e2), on(cupAt));
    });
    return { R, M, P, on, head };
}
/** How many breaths it has drawn by t. */
const breathed = (() => { const kept = new Map(); return (who, t) => { if (!kept.has(who)) { const l = [0]; for (let i = 0; i < LONG * 60 + 2; i++) l.push(l[i] + who.breath(i / 60) / 60); kept.set(who, l); } const l = kept.get(who), f = clamp(t * 60, 0, l.length - 1.001), i = Math.floor(f); return l[i] + (l[i + 1] - l[i]) * (f - i); }; })();
/** A place of its body as made, where it is now: by one bone. */
const put = (b, i, p) => V.add(b.P[i], turn(b.M[i], V.sub(p, AT[i])));

// ── What hangs on it ─────────────────────────────────────────────────────────
/** How the petal that is struck gives: down at once, up again, and to rest. */
const struck = (t) => { const s = t - HIT2; return s < 0 ? 0 : 0.62 * Math.exp(-2.6 * s) * Math.cos(2 * Math.PI * 1.75 * s - 0.9) * smooth(0, 0.05, s) + 0.30 * smooth(0, 0.1, s) * smooth(1.35, 0.75, s); };
/** How ray i of a collar stands, y of its way out: how far it is laid back (rad). open: 0 .. 2, as GREAT.collar has it. */
function stands(open, i, dip, own) {
    const a = RAY[i].a, front = 0.5 - 0.5 * Math.cos(a), o = clamp(open + 0.05 * Math.sin(3 * a + own) * open * (2 - open), 0, 2), near = Math.exp(-(((a - Math.PI) / 0.62) ** 2));
    return (y) => { const laid = 1.44 + 0.10 * y - 0.42 * front * (1 - 0.6 * y), wide = -0.62 + 0.62 * y ** 2.2 + 0.10 * Math.sin(2 * a + own) * y + dip * near * y, bud = mix(0.30, -2.45, smooth(0.0, 0.95, y)); return o <= 1 ? mix(laid, wide, o) : mix(wide, bud, o - 1); };
}
/** Chains of one of them: its collar (one veil of all its rays), its fingers, its feelers. */
function hung(who, state) {
    const z = who.size, list = [{ name: 'collar', K: SPAN, rays: RAY.map((r) => ({ long: r.long * z })), what: 0 }, ...FINGERS.map((f, i) => ({ name: `finger ${i}`, K: JOINTS, rays: [{ long: f.long * z }], what: 1, f, i })), ...[1, -1].map((s) => ({ name: `feeler ${s}`, K: 5, rays: [{ long: z * who.head * FEEL.slice(1).reduce((l, p, i) => l + V.len(V.sub(p, FEEL[i])), 0) }], what: 2, s }))];
    const world = (p) => p.map((v) => v * z), nape = LINKS - 2;
    const aim = (v, i, t) => { const b = state.b;
        if (v.what === 0) { const r = RAY[i], link = clamp(Math.round((r.at[2] - TAIL) / STEP - 0.5), 0, nape), o = who.collar(t), dip = who === GREAT ? struck(t) : 0; return { root: world(put(b, link, r.at)), turn: b.R[nape], out: r.out, back: stands(o, i, dip, who.seed + 0.9 * t) }; }
        if (v.what === 1) { const f = v.f, link = clamp(Math.round((f.z - TAIL) / STEP - 0.5), 0, nape), sway = 0.05 * Math.sin(0.9 * t + 7 * f.own), full = state.full(f, t), lay = mix(0.42, 0.10, full), d = f.way, c = Math.hypot(d[0], d[1]), out = [d[0] / c, d[1] / c, 0], a0 = Math.atan2(-d[2], c); return { root: world(put(b, link, f.at)), turn: b.R[link], out, back: (y) => a0 + sway + lay * y - 0.15 * full * y }; }
        const s = v.s, w = 0.16 * Math.sin(1.3 * t + s + who.seed) + 0.10 * Math.sin(3.1 * t + 2 * s), out = V.unit([s * (0.72 + 0.12 * w), -0.10, 0]); return { root: world(b.on([FEEL[0][0] * s, FEEL[0][1], FEEL[0][2]])), turn: b.head, out, back: (y) => -0.88 + 0.75 * y + 0.4 * w * y }; };
    const soft = who === GREAT ? 1 : 1.25, it = chains(list, { dt: 1 / (RATE * 2), drag: 16, steady: 0.95, quill: 0.9, aim, stiff: (v, y) => soft * (v.what === 0 ? 0.30 * (1 - y) ** 2 + 0.05 : v.what === 1 ? 0.18 * (1 - y) ** 2 + 0.022 : 0.40 * (1 - y) + 0.24), whole: (v, y) => soft * (v.what === 0 ? 0.24 : v.what === 1 ? 0.042 + 0.08 * (1 - y) : 0.34), wind: (p, e, y) => [0, -2.2 * y, 0] });
    return it;
}
/** The bones that a chain of joints makes, each from its joint toward the next; r0: how the first is held. */
const bonesOf = (p, K, rest, r0, first, b, z, k) => { let r = r0, was = V.unit(rest); for (let i = 0; i + 1 < K; i++) { const a = [p[3 * i], p[3 * i + 1], p[3 * i + 2]], c = [p[3 * i + 3], p[3 * i + 4], p[3 * i + 5]], d = V.unit(V.sub(c, a)); r = mul(swing(turn(r, was), d), r); b.R[first + i] = r; b.M[first + i] = r.map((v) => v * k); b.P[first + i] = a.map((v) => v / z); } };
/** What a pose comes to for the card: each bone by how it has gone from where it was made, sixteen numbers. */
function gone({ M, P }, z, all, o) { for (let i = 0; i < NAMES.length; i++, o += 16) { const m = M[i], d = V.sub(P[i], turn(m, AT[i])); for (let a = 0; a < 3; a++) { all[o + 4 * a] = m[a] * z; all[o + 4 * a + 1] = m[3 + a] * z; all[o + 4 * a + 2] = m[6 + a] * z; all[o + 12 + a] = d[a] * z; } all[o + 15] = 1; } }

// ── Its light ────────────────────────────────────────────────────────────────
/** How far down it the light has gone (its z, as made: from its throat to its tail), and how full each is behind that. */
export const front = { great: keys([WHEN.drinks, 0.115], [WHEN.lit, 0.080], [25.6, 0.020], [26.8, -0.060], [27.8, -0.130], [LONG, -0.140]), small: keys([WHEN.small - 0.1, 0.118], [WHEN.small + 0.6, 0.078], [31.8, 0.020], [32.6, -0.070], [33.1, -0.130], [LONG, -0.140]) };
/** How bright all of it is then. */
export const glow = { great: keys([0, 0.055], [HURT,0.04], [WHEN.drinks, 0.03], [26.2, 0.85], [27.2, 1.0], [29.6, 0.92], [WHEN.gives + 0.4, 0.62], [32, 0.60], [LONG, 0.70]), small: keys([0, 0.030], [5, 0.012], [WHEN.small, 0.0], [32.2, 0.9], [33.0, 1.1], [34, 0.85], [LONG, 0.9]) };
/** How much day still comes down the shaft: it is going. */
export const day = keys([0, 1], [16, 1], [21.4, 0.80], [24.6, 0.52], [27.6, 0.22], [31, 0.13], [LONG, 0.07]);
export const fullness = (who, f, t) => smooth(f + 0.012, f - 0.018, front[who](t)) * Math.min(1, glow[who](t));

export function bake() {
    const N = LONG * RATE + 1, n = NAMES.length, out = {}, W = { small: [0, 0, 0], great: [0, 0, 0], bead: [0, 0.4, 0] }, B = {}, all = {}, film = {}, eyes = {}, mids = {}, lips = {};
    const who = { great: GREAT, small: LITTLE }, H = {}, seen = {}; for (const k of Object.keys(who)) { all[k] = new Float32Array(16 * n * N); film[k] = new Float32Array(3 * RAYS * SPAN * N); eyes[k] = new Float32Array(3 * N); mids[k] = new Float32Array(3 * N); lips[k] = new Float32Array(3 * N); H[k] = hung(who[k], B[k] = { full: (f, t) => fullness(k, f.z, t) }); seen[k] = [0.2, 0.1, 0.05]; }
    // (The drops: x, y, z, which way what it lies on faces, how big, how flat it lies.)
    const drop = new Float32Array(8 * N), gift = new Float32Array(8 * N), brow = [0, 0.0262, 0.0935]; let bead = [0, 1, 0], judge = {};
    const run = (t, first) => { for (const k of ['great', 'small']) { const c = who[k], to = c.looks(t, W), s = seen[k]; /* (its look goes round to a thing, and not through itself: which way first, then how far) */ if (first) { s[0] = to[0]; s[1] = to[1]; s[2] = to[2]; } else { const o = W[k], a = V.sub(s, o), b = V.sub(to, o), la = Math.max(0.02, V.len(a)), lb = Math.max(0.02, V.len(b)), ua = V.mul(a, 1 / la), ub = V.mul(b, 1 / lb), an = Math.acos(clamp(V.dot(ua, ub), -1, 1)), u = 1 - Math.exp(-(1 / (RATE * 2)) * 7), go = Math.min(an * u, 6.5 / (RATE * 2)), ax = V.cross(ua, ub), d = an > 1e-3 && V.len(ax) > 1e-6 ? turn(about(V.unit(ax), go), ua) : ub, n2 = V.add(o, V.mul(d, mix(la, lb, u))); s[0] = n2[0]; s[1] = n2[1]; s[2] = n2[2]; } B[k].b = pose(c, t, s); H[k].step(t, first); W[k] = B[k].b.on([0, 0.024, 0.098]).map((v) => v * c.size); } };
    const settle = () => { for (let i = 0; i < 200; i++) run(0, i === 0); }; settle();
    const ray = (k, i, u) => { const p = H[k].veils[0].p, f = clamp(u) * (SPAN - 1), a = Math.min(SPAN - 2, Math.floor(f)), o = 3 * (i * SPAN + a), g = f - a; return [0, 1, 2].map((e) => p[o + e] * (1 - g) + p[o + 3 + e] * g); };
    for (let f = 0; f < N; f++) { const t = f / RATE; for (let s = 1; s <= 2; s++) run((f - 1 + s / 2) / RATE, false);
        // The drop: it hangs and swells; falls; is on its brow for a moment; the next hangs; falls; lies on the petal, which gives, and runs down it to its chin; is drunk.
        const g = B.great.b, [T1, T2] = [WHEN.falls, WHEN.falls2], hang = (from, to) => 0.0012 + (DROP - 0.0012) * clamp((t - from) / (to - from)) ** 0.6, under = (r) => TIP[1] - 0.9 * r; let d = [0, 9, 0, 0, 1, 0, 0, 0];
        if (t < T1) { const r = hang(-3, T1); d = [0, under(r), 0, 0, 1, 0, r, 0]; } else if (t < HIT1) d = [0, under(DROP) - 0.5 * DOWNWARD * (t - T1) ** 2, 0, 0, 1, 0, DROP, 0];
        else if (t < HIT1 + 0.9) { const p = V.mul(g.on(brow), 1), u = t - HIT1, up = turn(g.head, [0, 0.85, 0.5]); d = [...p, ...up, DROP * mix(1, 0.8, smooth(0, 0.1, u)) * (1 - smooth(0.12, 0.88, u)), smooth(0, 0.05, u) * 0.84]; } else if (t < T2) { const r = hang(HIT1 + 0.9, T2); d = [0, under(r), 0, 0, 1, 0, r, 0]; }
        else if (t < HIT2) d = [0, under(DROP) - 0.5 * DOWNWARD * (t - T2) ** 2, 0, 0, 1, 0, DROP, 0];
        else if (t < WHEN.sips + 0.45) { const u = mix(FELL, REST, clamp((t - WHEN.rolls) / (WHEN.sips - 0.15 - WHEN.rolls)) ** 1.6), p = ray('great', 7, u), q = ray('great', 7, u - 0.1), side = turn(g.R[LINKS - 2], [1, 0, 0]), nn = V.unit(V.cross(V.sub(q, p), side)), up = V.dot(nn, turn(g.R[LINKS - 2], [0, 0, 1])) < 0 ? V.mul(nn, -1) : nn, mouth = g.on([0, 0.0095, mix(0.1165, 0.1020, smooth(WHEN.sips + 0.05, WHEN.sips + 0.36, t))]), w = smooth(WHEN.sips - 0.12, WHEN.sips + 0.12, t), flat = 0.34 * (1 + 0.5 * Math.exp(-3 * (t - HIT2)) * Math.cos(2 * Math.PI * 6.5 * (t - HIT2))), way = turn(g.head, [0, 0, 1]);
            // (Drawn in at its lips it is long, and thin.)
            d = [...V.mix(V.add(p, V.mul(up, DROP * (1 - 0.6 * flat))), mouth, w), ...V.unit(V.mix(up, V.mul(way, V.dot(up, way) < 0 ? -1 : 1), w)), DROP * mix(1, 0.80, w) * (1 - smooth(WHEN.sips + 0.34, WHEN.sips + 0.45, t)), mix(flat, -0.35 * bell(WHEN.sips - 0.05, WHEN.sips + 0.45, t), w)]; }
        else { const r = hang(WHEN.drinks + 0.4, LONG + 4); d = [0, under(r), 0, 0, 1, 0, r, 0]; }
        drop.set(d, 8 * f); W.bead = d.slice(0, 3);
        // What it gives: a bead that comes out at its lip, and goes in at the other's.
        // (It is held between the lips of both; drawn long, it goes over, and in.)
        const lip = g.on([0, 0.0095, 0.1155]), its = B.small.b.on([0, 0.0095, 0.1140]).map((v) => v * LITTLE.size), its2 = B.small.b.on([0, 0.0098, 0.1010]).map((v) => v * LITTLE.size), much = smooth(28.9, 29.9, t) * (1 - smooth(WHEN.small - 0.12, WHEN.small + 0.06, t)), over = smooth(WHEN.gives - 0.1, WHEN.small - 0.2, t), inn = smooth(WHEN.small - 0.25, WHEN.small + 0.05, t), pull = bell(WHEN.gives - 0.15, WHEN.small - 0.02, t, 0.4); gift.set([...V.mix(V.mix(lip, its, over), its2, inn), ...V.unit(V.sub(its2, lip)), GIFT * much ** 0.5 * mix(1, 0.8, inn), -0.55 * pull], 8 * f);
        for (const k of ['great', 'small']) { const c = who[k], b = B[k].b, z = c.size; H[k].veils.forEach((v) => { if (v.what === 0) film[k].set(v.p, v.p.length * f); else if (v.what === 1) { const link = clamp(Math.round((v.f.z - TAIL) / STEP - 0.5), 0, LINKS - 1); bonesOf(v.p, JOINTS, v.f.way, b.R[link], v.f.bone, b, z, 1); } else { const s = v.s > 0 ? '+' : '-'; bonesOf(v.p, 5, V.sub([FEEL[1][0] * v.s, FEEL[1][1], FEEL[1][2]], [FEEL[0][0] * v.s, FEEL[0][1], FEEL[0][2]]), b.head, OF[`feeler${s}0`], b, z, c.head); } });
            gone(b, z, all[k], 16 * n * f); eyes[k].set(V.mul(V.add(b.P[OF['cup+']], b.P[OF['cup-']]), 0.5 * z), 3 * f); mids[k].set(V.mul(b.P[SOLE - 2], z), 3 * f); lips[k].set(b.on([0, 0.0095, 0.1140]).map((v) => v * z), 3 * f); }
        const cm = (p) => p.map((v) => +(100 * v).toFixed(1)); if (Math.abs(t - WHEN.sips) < 0.5 / RATE) judge.sip = [cm(g.on([0, 0.0095, 0.1150])), ...[0.2, 0.3, 0.4, 0.5, 0.6, 0.7].map((u) => cm(ray('great', 7, u)))]; for (const [q, w] of [[29.3, 'a'], [30.6, 'c'], [31.2, 'd']]) if (Math.abs(t - q) < 0.5 / RATE) judge[`lips ${w}`] = [cm(lip), cm(its)]; if (Math.abs(t - HIT1) < 0.5 / RATE) judge.brow = cm(g.on(brow)); if (Math.abs(t - HIT2) < 0.5 / RATE) judge.petal = cm(ray('great', 7, FELL)); if (Math.abs(t - WHEN.gives) < 0.5 / RATE) judge.lips = [cm(lip), cm(its)]; if (Math.abs(t - WHEN.touch) < 0.5 / RATE) judge.touch = [cm(lip), cm(W.small)];
    }
    void UP; void along; void rz; void ry; return { count: N, bones: n, rate: RATE, all: all.great, small: all.small, collars: film, eyes, mids, lips, drop, gift, judge };
}
