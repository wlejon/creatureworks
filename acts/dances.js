// A dance of five who have nothing in common but the beat (act.js's scores, and upright.js's for the giant). Set down about the giant by viewer/main.js's `stands`.
// The breaker starts it, out of boredom. It gets into the shag, then the sprite, then the lume; the giant last, and then there is no stopping it.
// On the last beat they stop dead, all of them. But one. It finds out. They look at it. Very well: it ends again, properly.
export const T = 0.56, b = (k) => 1 + T * k, LAST = 48;
/** For every `step`th beat of k0..k1. */
export const every = (k0, k1, step, f) => { const out = []; for (let k = k0, i = 0; k < k1; k += step, i++) out.push(...f(b(k), i)); return out; };
/** Down on the beat, and up from it. */
const bob = (k0, k1, low, high = 0, step = 1, q = 1) => every(k0, k1, step, (t) => [[t - 0.15, low, 0.17 / q], [t + 0.1, high, 0.28 / q]]);
/** To one side and to the other. */
const sway = (k0, k1, far, over = 0.7, step = 2, first = 1) => every(k0, k1, step, (t, i) => [[t - 0.4, (i % 2 ? -far : far) * first, over]]);
const END = b(LAST), LOOKS = END + 2.9, AGAIN = END + 6.2, TIME = 37.5;
export const DANCES = {
    breaker_drums: {
        creature: 'breaker', time: TIME, marks: {}, place: [[0, 0, 0, 0], [TIME, 0, 0, 0]],
        stamps: [...every(0, 24, 2, (t) => [{ leg: 3, t, lift: 0.14, high: 0, takes: 0.44 }]), ...every(24, 48, 2, (t, i) => [{ leg: i % 2 ? 1 : 3, t, lift: 0.18, high: 0, takes: 0.44 }]), { leg: 1, t: END, lift: 0.2, high: 0, takes: 0.44 }, { leg: 3, t: AGAIN, lift: 0.2, high: 0, takes: 0.44 }],
        parts: {
            look: [[0, 0, 0.1, 0.1], [b(9), -0.5, 0.15, 0.5], [b(13), 0, 0.1, 0.6], [b(18), 0.5, 0.0, 0.6], [b(21), 0, -0.1, 0.6], [LOOKS, 0.55, 0.1, 0.5], [AGAIN, 0, -0.1, 0.4]],
            bow: [[0, 0.3, 0.1], ...bob(8, 24, 0.2, 0.0), ...bob(24, 48, 0.05, -0.3), [END - 0.1, -0.45, 0.3], [LOOKS, -0.15, 0.5], [AGAIN - 0.5, 0.15, 0.35], [AGAIN, -0.5, 0.3]], nod: [...bob(2, 24, 0.14, -0.06), ...bob(24, 48, 0.02, -0.28), [END, -0.3, 0.2]], tilt: [...sway(24, 48, 0.14), [END, 0, 0.3], [LOOKS + 0.5, 0.2, 0.5], [AGAIN, 0, 0.3]],
            sink: [...bob(16, 24, 0.025), ...bob(24, 48, 0.05, 0), [END, 0.02, 0.2]], roll: [...sway(24, 48, 0.05), [END, 0, 0.3]], lid: [[0, 0.6, 0.1], [b(8), 0.3, 0.4], [b(24), 0.6, 0.5], [END, 0.1, 0.2], [AGAIN, 0.3, 0.3]], lift: [[0, 0, 0.1], [b(24), 0.5, 0.6]], lash: [[0, 0.2, 0.1], [b(24), 0.8, 0.5], [END, 0, 0.15], [AGAIN + 0.3, 0.4, 0.5]], lashes: [[0, 0.45, 0.1]],
            breath: [...every(24, 48, 4, (t) => [[t - 0.4, 1, 0.35], [t, -0.6, 0.5]]), [END, 0.6, 0.3], [LOOKS, -0.2, 1], [AGAIN - 0.5, 1.2, 0.4], [AGAIN, -0.7, 0.4]], holds: [[b(23), 1, 0.4]], throat: [...every(24, 48, 4, (t) => [[t - 0.05, 0.4, 0.1], [t + 0.3, 0, 0.2]]), [AGAIN, 0.7, 0.1], [AGAIN + 0.45, 0, 0.2]],
        },
    },
    shag_dances: {
        creature: 'shag', time: TIME, marks: {}, how: { rate: 240, quick: 0.6 },
        place: [[0, 0, 0, 0], [b(24), 0, 0, 0], ...every(24, 48, 4, (t, i) => [[t - 0.2, 0, 0, 0.5 * i * (i < 4 ? 0 : 0)], [t + 2 * T, i % 2 ? -0.07 : 0.07, 0, i % 2 ? -0.22 : 0.22]]), [END - 0.2, 0, 0, 0], [TIME, 0, 0, 0]],
        parts: {
            // (Three beats, and a half of one, that nobody else has.)
            sink: [...bob(7, 24, 0.045), ...bob(24, 52, 0.065, -0.01), [b(52) - 0.1, 0.03, 0.15], [LOOKS + 0.6, 0.035, 0.8], [AGAIN - 0.5, 0.05, 0.3], [AGAIN, -0.02, 0.2]],
            roll: [...sway(8, 24, 0.07, 0.45, 1), ...sway(24, 52, 0.13, 0.45, 1), [b(52) - 0.1, 0, 0.15]], bend: [...sway(16, 52, 0.12, 0.45, 1), [b(52) - 0.1, 0, 0.15]],
            look: [[0, 0, 0.1, 0.1], [b(3), 0.45, -0.3, 0.35], [b(6), 0, 0, 0.35], [b(24), 0, -0.2, 0.4], [b(52), 0, 0, 0.1], [b(52) + 0.5, -0.5, -0.2, 0.2], [b(52) + 1.3, 0.6, -0.3, 0.25], [b(52) + 2.1, 0.1, -0.5, 0.4], [LOOKS + 1.0, 0, 0.2, 0.5], [AGAIN - 0.9, 0.3, -0.2, 0.2], [AGAIN, 0, -0.35, 0.2]],
            nod: [...bob(5, 24, 0.14, -0.05), ...bob(24, 52, 0.12, -0.14), [b(52), 0, 0.1], [LOOKS + 0.8, 0.05, 0.5], [AGAIN, -0.2, 0.2]], tilt: [...sway(24, 52, 0.2, 0.45, 1), [b(52), 0, 0.15]], shake: [[b(32), 0.5, 0.2], [b(36), 0, 0.3], [b(44), 0.6, 0.2], [b(50), 0, 0.3], [AGAIN + 0.2, 0.5, 0.1], [AGAIN + 1, 0, 0.4]],
            lift: [[0, 0.1, 0.1], [b(7), 0.6, 0.3], [b(52), 0.1, 0.4], [LOOKS + 0.6, -0.2, 0.4], [AGAIN, 0.8, 0.2]], lash: [[0, 0.1, 0.1], [b(7), 0.8, 0.3], [b(52), 0, 0.1], [AGAIN + 0.2, 0.9, 0.2]], lashes: [[0, 1 / T, 0.1]],
            jaw: [...every(24, 52, 2, (t) => [[t - 0.05, 0.3, 0.1], [t + 0.2, 0.03, 0.15]]), [AGAIN, 0.35, 0.1], [AGAIN + 0.9, 0.1, 0.3]], throat: [...every(24, 52, 2, (t) => [[t - 0.05, 0.6, 0.07], [t + 0.2, 0, 0.1]]), [AGAIN, 0.8, 0.08], [AGAIN + 0.5, 0, 0.2]], breath: [...every(22, 52, 2, (t) => [[t - 0.45, 1, 0.3], [t, -0.4, 0.4]]), [b(52) + 0.3, 1.2, 0.2], [LOOKS + 0.6, -0.6, 1.2], [AGAIN - 0.5, 1.3, 0.35], [AGAIN, -0.6, 0.5]], holds: [[b(21), 1, 0.3]],
        },
    },
    sprite_bops: {
        creature: 'sprite', time: TIME, marks: {},
        leaps: [...every(28, 48, 2, (t) => [{ t: t - 0.075, lands: t, sinks: 0.07, gives: 0.06, gathers: 0.16, lifts: 0.05, apart: [0, 0] }]), { t: AGAIN - 0.09, lands: AGAIN, sinks: 0.05, gives: 0.06, gathers: 0.3, lifts: 0.05, apart: [0, 0] }],
        place: [[0, 0, 0, 0.3], [b(26), 0, 0, 0.3], [b(27), 0, 0, 0], [END, 0, 0, 0], [LOOKS, 0, 0, 0], [LOOKS + 0.6, 0, 0, 0.5], [AGAIN - 1.9, 0, 0, 0.5], [AGAIN - 1.3, 0, 0, 0], [TIME, 0, 0, 0]],
        parts: {
            look: [[0, 0.2, 0.1, 0.1], [b(4), -0.5, 0, 0.12], [b(9), 0.5, -0.2, 0.12], [b(12), 0, 0, 0.12], [b(20), 0.7, -0.4, 0.15], [b(23), 0, -0.1, 0.15], [LOOKS, 0.8, 0, 0.1], [AGAIN - 1.4, 0, -0.1, 0.15]],
            nod: [...bob(11, 28, 0.2, -0.08, 1, 1.6), [b(28), 0, 0.2]], bow: [...bob(16, 28, 0.2, -0.15, 1, 1.4), [b(28), -0.08, 0.2], [END, -0.35, 0.1], [LOOKS, 0.1, 0.15], [AGAIN + 0.1, -0.4, 0.12]], crook: [...bob(16, 28, -0.1, 0.3, 1, 1.4), [b(28), 0.4, 0.2]], tilt: [...sway(12, 48, 0.25, 0.2, 2), [END, 0, 0.1], [LOOKS + 0.2, 0.4, 0.12], [AGAIN - 0.6, 0, 0.12]], sink: [...bob(14, 27, 0.05, 0, 1, 1.4), [b(27), -0.05, 0.2, 0], [END + 0.2, 0, 0.3], [AGAIN - 0.5, -0.05, 0.2, 0], [AGAIN + 0.5, 0, 0.3]],
            open: [...every(20, 48, 4, (t) => [[t - 0.1, 0.9, 0.12], [t + 2 * T - 0.1, 0.2, 0.2]]), [END, 1, 0.1], [LOOKS, 0.1, 0.4], [AGAIN, 1, 0.1], [AGAIN + 1.6, 0.3, 0.4]], raise: [[b(20), 0.6, 0.2], [LOOKS, 0, 0.4], [AGAIN, 0.8, 0.1]], ears: [...bob(12, 48, 0.5, -0.6, 1, 1.6), [END, -0.9, 0.1]], lift: [[0, 0.4, 0.1], [AGAIN, 0.9, 0.15]], lash: [[0, 0.5, 0.1], [END, 0, 0.1], [AGAIN + 0.4, 0.5, 0.2]], lashes: [[0, 1 / T, 0.1]],
            lid: [[0, 0, 0.1], [b(20), 0.3, 0.2], [END, 0, 0.1]], pupil: [[0, 1.3, 0.1]], jaw: [...every(25, 48, 2, (t) => [[t - 0.04, 0.5, 0.06], [t + 0.12, 0.05, 0.08]]), [AGAIN, 0.5, 0.06], [AGAIN + 0.3, 0.1, 0.1]], throat: [...every(25, 48, 2, (t) => [[t - 0.04, 0.6, 0.05], [t + 0.12, 0, 0.06]]), [AGAIN, 0.7, 0.05], [AGAIN + 0.25, 0, 0.1]], breath: [[b(24), 0.6, 0.2], ...every(25, 48, 2, (t) => [[t - 0.3, 0.9, 0.15], [t - 0.04, 0, 0.2]])], holds: [[b(24), 1, 0.1], [END + 1, 0, 0.3], [AGAIN - 0.5, 1, 0.1]],
        },
    },
    lume_dances: {
        creature: 'lume', time: TIME, marks: {}, place: [[0, 0, 0, 0], [b(24), 0, 0, 0], ...every(24, 48, 4, (t, i) => [[t + T, i % 2 ? -0.08 : 0.08, 0, i % 2 ? -0.16 : 0.16]]), [END - 0.2, 0, 0, 0], [TIME, 0, 0, 0]],
        parts: {
            // (It has all its bones to spend on one beat.)
            look: [[0, -0.2, 0.1, 0.1], [b(10), -0.6, 0.15, 0.4], [b(14), 0.1, 0.05, 0.5], [b(24), 0, -0.1, 0.5], [LOOKS, -0.15, 0.25, 0.4], [AGAIN - 0.8, 0, 0, 0.4]], wring: [...sway(16, 48, 0.4, 0.8), [END, 0, 0.2]], tilt: [...sway(16, 48, 0.2, 0.8, 2, -1), [END, 0, 0.2], [LOOKS + 0.3, -0.25, 0.4], [AGAIN, 0, 0.3]], bend: [...sway(17, 48, 0.22, 0.8), [END, 0, 0.25]], roll: [...sway(20, 48, 0.08, 0.8), [END, 0, 0.2]], swing: [...sway(17, 48, 0.4, 0.8, 2, -1), [END, 0, 0.3]],
            bow: [[0, 0.1, 0.1], ...bob(16, 48, 0.12, -0.12, 2), [END, -0.3, 0.2], [LOOKS, 0, 0.5], [AGAIN, -0.35, 0.25]], crook: [[b(16), 0.4, 0.6], [END, 0.6, 0.2]], sink: [...bob(16, 48, 0.04, 0, 1), [END, 0, 0.2]], lift: [[0, 0, 0.1], [b(16), 0.7, 0.8]], curl: [[b(16), 0.4, 0.8]], lid: [[0, 0.2, 0.1], [b(18), 0.75, 0.6], [END, 0.05, 0.12], [AGAIN, 0.5, 0.4]],
            glow: [[0, 0.12, 0.1], ...every(16, 24, 2, (t) => [[t - 0.06, 0.7, 0.08], [t + 0.1, 0.15, 0.5]]), ...every(24, 48, 1, (t) => [[t - 0.06, 1, 0.07], [t + 0.06, 0.25, 0.4]]), [END - 0.06, 1.3, 0.07], [END + 0.3, 0.3, 1.2], [AGAIN - 0.06, 1.4, 0.07], [AGAIN + 0.5, 0.3, 1.5]], run: [[0, 0, 0.1], [b(24), 0.6, 0.6], [END, 0, 0.2]],
            breath: [...every(16, 48, 4, (t) => [[t - 0.5, 1, 0.5], [t + 0.2, -0.5, 1.2]]), [END, 0.5, 0.2]], holds: [[b(15), 1, 0.4]],
        },
    },
};
/** The giant's hands over its head, going over to one side and then the other. */
const arms = (s) => [
    ...every(24, 32, 4, (t, i) => [{ t: t - 0.9, over: 1.3, in: 'chest', at: [0.6, 1.4 + (i % 2 ? 0.08 : 0), 0.62], f: [-0.2, 0.55, 0.8], n: [-0.8, 0, -0.5], out: 0.8, arc: 0.08 }]),
    ...every(32, 48, 2, (t, i) => { const d = (i % 2 ? -1 : 1) * s; return [{ t: t - 0.5, over: 0.9, in: 'chest', at: [0.67 + 0.16 * d, 2.1 + 0.05 * d, 0.26], f: [0.15 + 0.4 * d, 1, 0.1], n: [-0.2, 0.1, 1], out: 0.6, arc: 0.04 }]; }),
    // (Its right hand leads, and goes highest; its left comes after it, wider and not so high, and is let fall first: or they are two of one.)
    { t: END - 0.12, over: s > 0 ? 0.42 : 0.3, in: 'chest', at: s > 0 ? [1.02, 1.72, 0.34] : [0.88, 2.04, 0.2], f: s > 0 ? [0.8, 0.6, 0.2] : [0.5, 0.85, 0.1], n: [-0.2, 0.1, 1], out: 0.6 }, { t: LOOKS + (s > 0 ? 0 : 0.45), over: s > 0 ? 1.1 : 1.5, in: 'hang', arc: 0.08 },
    { t: AGAIN - (s > 0 ? 0.75 : 1.0), over: s > 0 ? 0.95 : 1.05, in: 'chest', at: s > 0 ? [1.04, 1.62, 0.36] : [0.9, 2.04, 0.2], f: s > 0 ? [0.85, 0.5, 0.2] : [0.5, 0.85, 0.1], n: [-0.2, 0.1, 1], out: 0.6, arc: 0.14 }, { t: AGAIN + (s > 0 ? 2.2 : 1.8), over: 1.6, in: 'hang', arc: 0.08 },
];
export const DANCED = {
    giant_joins: {
        creature: 'giant', time: TIME, marks: {}, hard: 8, whips: 12, over: 0.1, how: { loose: 0.6, quick: 1.15, beat: 0.8, takes: 0.55, hz: 2.4 }, place: [[0, 0, 0, 0], [TIME, 0, 0, 0]],
        parts: {
            look: [[-9, 0.1, 0.1, 0.5], [b(6), 0.5, 0.35, 0.8], [b(11), -0.4, 0.4, 0.9], [b(16), 0.3, 0.4, 0.8], [b(20), 0, 0.1, 0.8], [b(24), 0, -0.1, 0.8], [LOOKS - 0.2, 0.45, 0.5, 0.7], [AGAIN - 0.7, 0, 0.1, 0.5], [AGAIN, 0, -0.2, 0.3]],
            nod: [...bob(15, 48, 0.15, -0.04), [END, -0.05, 0.2]], sink: [...bob(20, 24, 0.03, 0.005), ...bob(24, 48, 0.06, 0), [END, 0, 0.25], [AGAIN - 0.45, 0.07, 0.3], [AGAIN, 0, 0.25]], shrug: [...bob(18, 32, 0, 0.035), [b(32), 0, 0.3]], shift: [...sway(24, 48, 0.6, 0.9), [END, 0, 0.5]], roll: [...sway(24, 48, 0.09, 0.9), [END, 0, 0.4]], bend: [...sway(32, 48, 0.18, 0.9), [END, 0, 0.4]], turn: [...sway(24, 32, 0.14, 0.9), [b(32), 0, 0.6]], tilt: [...sway(24, 48, 0.16, 0.9, 2, -1), [END, 0, 0.3], [LOOKS, -0.15, 0.6], [AGAIN - 0.5, 0, 0.4]],
            arch: [[b(24), -0.06, 1], [END, -0.14, 0.3], [LOOKS, 0.06, 0.8], [AGAIN, -0.16, 0.35]], lid: [[-9, 0.3], [b(5), 0.15, 0.4], [b(22), 0.7, 0.6], [b(32), 0.95, 0.5], [END, 0.2, 0.2], [AGAIN, 0.5, 0.3]], ears: [[0, -0.2, 0.4], [b(24), -0.5, 0.6]],
            jaw: [...every(32, 48, 4, (t) => [[t - 0.05, 0.34, 0.2], [t + 2 * T, 0.05, 0.3]]), [END, 0.05, 0.15], [AGAIN, 0.45, 0.15], [AGAIN + 1, 0.1, 0.4]], throat: [...every(32, 48, 4, (t) => [[t - 0.05, 0.55, 0.15], [t + 2 * T, 0, 0.25]]), [AGAIN, 0.7, 0.12], [AGAIN + 0.9, 0, 0.3]], breath: [...every(32, 48, 4, (t) => [[t - 0.6, 1.2, 0.5], [t, -0.4, 1.1]]), [END + 0.2, 0.9, 0.5], [LOOKS, -0.3, 1], [AGAIN - 0.5, 1.4, 0.4], [AGAIN, -0.8, 1]], holds: [[b(30), 1, 0.4]],
            'fist.l': [[-9, 0.3], [b(23), 0.8, 0.5], [b(31), 0, 0.5], [LOOKS, 0.3, 0.8], [AGAIN - 0.4, 0, 0.3]], 'fist.r': [[-9, 0.3], [b(23), 0.8, 0.5], [b(31), 0, 0.5], [LOOKS, 0.3, 0.8], [AGAIN - 0.4, 0, 0.3]], 'spread.l': [[b(31), 0.6, 0.5], [END, 1, 0.2], [LOOKS, 0, 0.8], [AGAIN, 1, 0.3]], 'spread.r': [[b(31), 0.6, 0.5], [END, 1, 0.2], [LOOKS, 0, 0.8], [AGAIN, 1, 0.3]],
        },
        hands: { l: arms(1), r: arms(-1) },
    },
};
/** What they dance to, on top of their own feet and voices: a drum as of a hollow log, a shaken rattle between, a plucked bass; and a tune of five notes that comes in with the giant. Each is in from when its dancer is. */
export function music({ struck, air }) {
    const all = [], put = (at, graph, gain, pan = 0, seed = 1) => all.push({ at, graph, gain: 0.5 * gain, pan, seed });
    const log = (f, long) => struck({ freq: f, hard: 0.004, color: 'brown', modes: [[1, long, 1], [1.62, 0.5 * long, 0.4], [2.7, 0.25 * long, 0.2]] }), bar = (f) => struck({ freq: f, hard: 0.0015, modes: [[1, 0.7, 1], [3.93, 0.22, 0.25], [9.2, 0.06, 0.08]] }), gut = (f) => struck({ freq: f, hard: 0.006, color: 'brown', modes: [[1, 0.6, 1], [2, 0.4, 0.5], [3, 0.25, 0.25], [4, 0.15, 0.1]] });
    const hiss = air({ long: 0.09, f: [[0, 5200]], a: [[0, 0], [0.002, 1, 0.006], [0.012, 0, 0.07]], q: 0.9, color: 'white' });
    const ROOT = 110, SCALE = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3, 2], BASS = [1, 1, 5 / 6, 3 / 4], TUNE = [[0, 3], [1, 4], [1.5, 5], [2, 4], [3, 3], [4, 2], [5, 3], [5.5, 2], [6, 1], [7, 0], [8, 3], [9, 4], [9.5, 5], [10, 4], [11, 3], [12, 2], [13, 1], [14, 0]];
    for (let k = 0; k < LAST; k++) {
        if (k % 2 === 0) put(b(k), log(82, 0.35), k < 24 ? 0.34 : 0.45, -0.3, 1 + (k % 3)); else if (k >= 8) put(b(k), log(196, 0.14), 0.2, 0.3, 4 + (k % 3));
        if (k >= 12) for (const u of [0.5, ...(k >= 24 ? [0, 0.75] : [])]) put(b(k + u), hiss, u === 0.5 ? 0.16 : 0.09, 0.4, 10 + ((4 * (k + u)) % 7));
        if (k >= 16) { const r = ROOT * 0.5 * BASS[(k >> 2) % 4]; if (k % 4 !== 3) put(b(k), gut(k % 4 === 2 ? r * 1.5 : r), 0.3, 0, 20 + (k % 4)); else put(b(k + 0.5), gut(r * 2), 0.2, 0, 24); }
    }
    for (const from of [24, 32, 40]) for (const [k, n] of TUNE) if (k < 8 && (from !== 40 || k < 8)) put(b(from + k), bar(4 * ROOT * SCALE[TUNE[(TUNE.findIndex(([q]) => q === k) + (from === 32 ? 10 : 0)) % TUNE.length][1]]), 0.34, 0.15, 60 + 2 * k);
    for (const at of [END, AGAIN]) { put(at, log(82, 0.5), 0.36, -0.2, 1); put(at, gut(ROOT * 0.5), 0.24, 0, 2); for (const n of [1, 1.25, 1.5, 2]) put(at + 0.012 * n, bar(4 * ROOT * n), 0.2, 0.2, 40 + 4 * n); }
    return all;
}
