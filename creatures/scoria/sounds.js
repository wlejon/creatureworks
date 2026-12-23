// What comes out of Scoria: seven metres of her breathing in her sleep; what she says as she gets up; her yawn; her call, and the fire that comes with it.
// Her feet on the cinder, her claws drawn through it, her plates and the air her wings push are read off her motion (sound/touched.js, by what motion.js says of her), and the wind over the ledge is the world's (sound/scape.js).
import { LEAP, UP } from './motion.js';
import { some } from '../../sound/kit.js';

export const VOICES = {
    scoria(time, { air, struck, throat }) {
        // (What has no name in motion.js goes by how long before her leap it is.)
        const out = [], put = (at, graph, gain, seed, more = {}) => out.push({ at, graph, gain, seed, ...more }), L = (before) => LEAP - before;
        // Asleep: in, and out, longer, with a little of her throat in it. Then the snort she wakes herself with.
        const breath = (t, inn, ex, loud, purr = 1) => { put(t, air({ long: inn, f: [[0, 210], [0.6 * inn, 420], [inn, 380]], a: [[0, 0], [0.55 * inn, 0.7], [inn, 0]], q: 0.7 }), 0.10 * loud, 3); put(t + inn + 0.12, air({ long: ex, f: [[0, 430], [0.25 * ex, 340], [ex, 160]], a: [[0, 0], [0.16 * ex, 1], [0.5 * ex, 0.5], [ex, 0]], q: 0.6 }), 0.16 * loud, 5);
            if (purr) put(t + inn + 0.15, throat({ long: ex, f: [[0, 44], [0.3 * ex, 49], [ex, 38]], a: [[0, 0], [0.2 * ex, 1], [0.6 * ex, 0.4], [ex, 0]], f1: [[0, 260]], f2: [[0, 620]], vowel: 'o', tract: 0.40, breath: 0.8, open: 0.4, jitter: 0.06, sub: 0.3 }), 0.13 * loud * purr, 7); };
        breath(0.15, 2.1, 3.1, 0.9); breath(5.7, 1.2, 1.2, 0.6, 0.6);
        put(8.40, air({ long: 0.95, f: [[0, 900], [0.10, 620], [0.95, 260]], a: [[0, 0], [0.03, 1], [0.35, 0.45], [0.95, 0]], q: 0.6 }), 0.42, 9);
        // Up: she heaves, and says something of it; her breath let go. The yawn: her breath drawn in, and let go on a falling note.
        put(UP.heaves + 0.05, throat({ long: 1.5, f: [[0, 58], [0.5, 66], [1.5, 46]], a: [[0, 0], [0.3, 1], [0.9, 0.5], [1.5, 0]], f1: [[0, 300], [1.5, 240]], f2: [[0, 700]], vowel: 'o', tract: 0.42, breath: 0.6, open: 0.4, jitter: 0.05, sub: 0.35 }), 0.26, 11);
        put(UP.breathes, air({ long: 0.85, f: [[0, 520], [0.2, 380], [0.85, 180]], a: [[0, 0], [0.08, 1], [0.35, 0.5], [0.85, 0]], q: 0.6 }), 0.20, 12);
        put(L(17.45), air({ long: 1.2, f: [[0, 300], [1.2, 900]], a: [[0, 0], [0.9, 1], [1.2, 0]], q: 0.8 }), 0.14, 13); put(L(16.3), throat({ long: 1.15, f: [[0, 96], [0.25, 112], [1.15, 54]], a: [[0, 0], [0.12, 1], [0.6, 0.6], [1.15, 0]], f1: [[0, 620], [1.15, 300]], f2: [[0, 1250], [1.15, 760]], vowel: 'a', tract: 0.45, breath: 1.1, open: 0.55, jitter: 0.03, sub: 0.2 }), 0.30, 15);
        // Her breath drawn; her call; the fire that rides on it.
        put(L(4.95), air({ long: 1.1, f: [[0, 260], [1.1, 760]], a: [[0, 0], [0.85, 1], [1.1, 0]], q: 0.8 }), 0.16, 23);
        for (const [k, gain, f1, f2, seed, pan] of [[1, 0.50, 520, 1050, 25, 0], [1.012, 0.34, 430, 1500, 26, -0.3], [1.498, 0.20, 640, 1320, 27, 0.3]]) put(L(3.82), throat({ long: 2.3, f: [[0, 62 * k], [0.28, 104 * k], [0.9, 112 * k], [1.6, 92 * k], [2.3, 48 * k]], a: [[0, 0], [0.13, 1], [1.3, 0.9], [1.8, 0.5], [2.3, 0]], f1: [[0, 0.6 * f1], [0.3, f1], [1.7, 0.9 * f1], [2.3, 0.5 * f1]], f2: [[0, 0.8 * f2], [0.3, f2], [2.3, 0.7 * f2]], vowel: 'a', tract: 0.42, breath: 0.7, open: 0.5, jitter: 0.045, shimmer: 0.12, sub: 0.45 }), gain, seed, { pan });
        put(L(3.7), air({ long: 2.4, f: [[0, 300], [0.3, 720], [1.5, 560], [2.4, 170]], a: [[0, 0], [0.12, 1], [1.5, 0.85], [2.4, 0]], q: 0.45, color: 'brown' }), 0.85, 29); put(L(3.65), air({ long: 1.9, f: [[0, 2600], [1.9, 1300]], a: [[0, 0], [0.15, 1], [1.4, 0.7], [1.9, 0]], q: 0.5 }), 0.12, 30);
        for (let i = 0; i < 46; i++) put(L(3.6) + 2.3 * some(i, 0.618), struck({ freq: 1500 + 3200 * some(i, 0.37), hard: 0.0008, modes: [[1, 0.006, 1], [1.9, 0.004, 0.6]] }), 0.07 * some(i, 0.73) ** 2, 1 + i % 29, { pan: some(i, 0.41) - 0.5 });
        return out;
    },
};
