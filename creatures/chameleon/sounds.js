// What comes out of the chameleon itself, close by: its mouth; its tongue, slowed as it is seen, a wet crack, a whirr, a smack; its meal, dry wings between wet jaws; its breath. And who else is there: a fly, that comes and stops.
// Its claws and its tail on the bough are read off its motion (sound/touched.js, by what motion.js says of it).
import { BITES, SWALLOWS, TIMES } from './motion.js';

/** How much louder all of it is than it is written below. */
const LOUD = 10.5;
export const VOICES = {
    chameleon(time, { tread, air, struck, track }) {
        const out = [], add = (at, graph, gain, seed, more = {}) => out.push({ at, graph, gain, seed, ...more }), rub = (weight, ground, long) => ({ matter: 'rub', weight, ground, long });
        // The flies: two wings, some 200 times a second, higher as one comes nearer; it settles, and there is nothing.
        const buzz = (from, to, seed, loud) => { const long = to - from, f = [[0, 178]], a = [[0, 0]]; for (let i = 1; i <= 12; i++) { const u = i / 12; f.push([(i - 1) / 12 * long, 186 + 26 * u + 13 * Math.sin(4.7 * i + seed), long / 12]); a.push([(i - 1) / 12 * long, (0.10 + 0.90 * u * u) * (0.75 + 0.25 * Math.sin(2.9 * i + seed)), long / 12 - 0.03]); } a.push([long - 0.012, 0, 0.025]);
            add(from, { nodes: { f: track(f), a: track(a), o: { type: 'osc', wave: 'saw', freq: 'f', gain: 0.8 }, n: { type: 'noise', color: 'pink', gain: 0.1 }, m: { type: 'mix', inputs: ['o', 'n'] }, l: { type: 'filter', mode: 'lowpass', input: 'm', cutoff: 2300, q: 0.6 }, b: { type: 'filter', mode: 'highpass', input: 'l', cutoff: 330, q: 0.7, gain: 'a' } }, output: 'b', duration: long + 0.05 }, loud, seed, { pan: 0.25 }); };
        buzz(TIMES.COMES - 0.3, TIMES.SITS, 361, 0.030); buzz(TIMES.COMES2 - 0.1, TIMES.SITS2, 362, 0.042);
        // Its mouth comes open: lips that part, wet.
        for (let i = 0; i < 6; i++) add(18.75 + 0.23 * i + 0.06 * Math.sin(5 * i), tread(0.002, 'mud', { hard: 0.6 }), 0.022 + 0.004 * i, 370 + i); add(19.7, rub(0.02, 'mud', 0.5), 0.022, 378); add(TIMES.FIRE - 0.32, rub(0.03, 'mud', 0.30), 0.032, 379);
        // It lets fly. (Slowed: all of it lower and longer than it is.) A crack as it leaves the bone it lay on, the air it goes through, the smack of its end.
        const { FIRE, HIT, OFF, IN } = TIMES;
        add(FIRE - 0.004, tread(0.05, 'mud', { hard: 1.5 }), 0.34, 380); add(FIRE, struck({ freq: 240, hard: 0.004, color: 'pink', modes: [[1, 0.030, 0.8], [2.2, 0.018, 0.5], [4.6, 0.008, 0.35]] }), 0.20, 381);
        add(FIRE + 0.01, air({ long: HIT - FIRE + 0.05, f: [[0, 420], [0.02, 1250, 0.30], [0.34, 700, 0.30]], a: [[0, 0], [0.015, 1, 0.10], [0.20, 0.35, 0.30], [0.54, 0, 0.12]], q: 0.9 }), 0.105, 382, { pan: 0.05 });
        add(HIT - 0.004, tread(0.035, 'mud', { hard: 1.4 }), 0.36, 383, { pan: 0.15 }); add(HIT, tread(0.012, 'litter', { hard: 1.1 }), 0.16, 384, { pan: 0.15 }); add(HIT + 0.05, rub(0.04, 'mud', 0.28), 0.06, 385, { pan: 0.15 });
        // (The fly's wings, slowed: a flutter that can be counted. And the tongue goes home.)
        for (let t = HIT + 0.12, i = 0; t < IN - 0.1; t += 0.098, i++) add(t, air({ long: 0.085, f: [[0, 300], [0.01, 620, 0.03], [0.045, 300, 0.035]], a: [[0, 0], [0.012, 1, 0.022], [0.038, 0, 0.042]], q: 0.6 }), 0.034 * (0.7 + 0.3 * Math.sin(3 * i)), 390 + i, { pan: 0.15 - 0.012 * i });
        add(OFF + 0.05, air({ long: 1.25, f: [[0, 380], [0.3, 820, 0.85]], a: [[0, 0], [0.1, 0.35, 0.4], [0.6, 1, 0.5], [1.15, 0, 0.07]], q: 0.8 }), 0.040, 417, { pan: 0.05 });
        // Its mouth shuts on it.
        add(IN + 0.02, tread(0.06, 'mud', { hard: 1.1 }), 0.26, 420); add(IN + 0.03, tread(0.010, 'litter', { hard: 1.3 }), 0.13, 421); add(IN + 0.10, rub(0.04, 'mud', 0.22), 0.06, 422);
        // It eats: at each bite a dry crackle in something wet, less dry each time.
        BITES.forEach((b, i) => { const dry = 1 - 0.17 * i; add(b - 0.04, tread(0.004, 'mud', { hard: 0.6 }), 0.060, 430 + 9 * i); add(b + 0.13, tread(0.018, 'mud', { hard: 0.9 }), 0.150, 431 + 9 * i); for (let j = 0; j < 4; j++) add(b + 0.10 + 0.024 * j + 0.008 * Math.sin(9 * j + i), tread(0.003, 'litter', { hard: 1.3 }), 0.105 * dry * (0.6 + 0.4 * Math.sin(4 * j + i) ** 2), 432 + 9 * i + j); add(b + 0.17, rub(0.03, 'mud', 0.16), 0.070, 437 + 9 * i); });
        add(SWALLOWS - 0.10, rub(0.05, 'mud', 0.26), 0.070, 480); add(SWALLOWS + 0.12, tread(0.020, 'mud', { hard: 0.6 }), 0.085, 481); add(SWALLOWS + 0.42, tread(0.004, 'mud', { hard: 0.6 }), 0.040, 482);
        // It breathes out, through its nose: that was good.
        add(28.75, air({ long: 1.1, f: [[0, 900], [0.08, 1500, 0.3], [0.45, 760, 0.55]], a: [[0, 0], [0.05, 0.9, 0.22], [0.36, 0, 0.68]], q: 0.55 }), 0.036, 485); add(30.9, air({ long: 1.2, f: [[0, 820], [0.1, 1300, 0.4], [0.55, 700, 0.55]], a: [[0, 0], [0.06, 0.8, 0.3], [0.45, 0, 0.7]], q: 0.55 }), 0.024, 486);
        for (let i = 0; i < 3; i++) add(36.15 + 0.24 * i, tread(0.002, 'mud', { hard: 0.6 }), 0.030, 488 + i);
        // (Written as they stand to each other; brought up together, what is loud already by less.)
        return out.map((e) => ({ ...e, gain: LOUD * e.gain / (1 + 13 * e.gain) }));
    },
};
