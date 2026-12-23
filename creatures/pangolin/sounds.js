// What comes out of the pangolin itself: its nose, which is never quiet; its tongue; a huff as it rolls up, its breath inside the ball, and a sigh when it has shaken itself.
// Its feet, its claws in the earth, the fruit that comes down beside it and its plates are read off its motion (sound/touched.js, by what motion.js says of it).
import { TIMES } from './motion.js';

export const VOICES = {
    pangolin(time, kit) {
        const { tread, air } = kit, out = [], { HIT, BALL, OUT, UP, SHAKE, GO, EAT } = TIMES, add = (at, graph, gain, seed, pan = 0) => out.push({ at, graph, gain, seed, pan });
        // Its nose: two or three short breaths in, and one out.
        const sniff = (t, many, loud, k) => { for (let i = 0; i < many; i++) add(t + 0.17 * i + 0.02 * Math.sin(5 * i + k), air({ long: 0.11, f: [[0, 1500], [0.01, 3100, 0.07]], a: [[0, 0], [0.008, 1, 0.03], [0.05, 0, 0.055]], q: 0.7, color: 'white' }), loud * (0.7 + 0.3 * Math.sin(3 * i + k) ** 2), 70 + 9 * k + i, 0.05); add(t + 0.17 * many + 0.08, air({ long: 0.30, f: [[0, 1500], [0.03, 800, 0.25]], a: [[0, 0], [0.02, 0.8, 0.06], [0.09, 0, 0.20]], q: 0.6 }), 0.7 * loud, 71 + 9 * k); };
        [[0.9, 3], [2.1, 2], [3.7, 4], [4.9, 3], [6.35, 4], [7.05, 3], [9.62, 3], [OUT + 0.55, 2], [OUT + 1.05, 4], [GO + 1.5, 3], [GO + 3.4, 3]].forEach(([t, n], k) => sniff(t, n, t > OUT && t < UP ? 0.022 : 0.016, k));
        // (A tongue makes next to no sound: a small wet tick now and then, close by.)
        for (let t = EAT[0] + 0.35, k = 0; t < EAT[1] - 0.2; t += 0.37, k++) if (k % 3 !== 1) add(t, tread(0.001, 'mud', { hard: 0.5 }), 0.007, 300 + k);
        add(HIT + 0.06, air({ long: 0.55, f: [[0, 900], [0.05, 2300, 0.2], [0.3, 1300, 0.2]], a: [[0, 0], [0.02, 1, 0.08], [0.16, 0, 0.36]], q: 0.55, color: 'white' }), 0.050, 351);
        for (let t = BALL + 1.0, k = 0; t < OUT + 0.2; t += 1 / 0.42, k++) add(t, air({ long: 1.0, f: [[0, 700], [0.3, 1050, 0.4], [0.75, 650, 0.25]], a: [[0, 0], [0.05, 0.9, 0.35], [0.45, 0, 0.5]], q: 0.6 }), 0.011, 360 + k);
        add(SHAKE + 1.12, air({ long: 0.5, f: [[0, 1300], [0.04, 750, 0.35]], a: [[0, 0], [0.03, 0.9, 0.08], [0.15, 0, 0.32]], q: 0.6 }), 0.022, 430);
        return out;
    },
};
