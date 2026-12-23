// What sounds of itself where Lull is: the star, a thin high chord as of glasses rubbed, that each swallow takes a voice from and that is heard in Lull from then on, low and warm;
// its swallowing; and, when there is a star again, the same chord, whole.
// Its veils, the air it goes through and the water it touches are read off its motion (sound/touched.js, by what motion.js says of it).
import { GULPS, LONG } from './motion.js';

/** The star's voices (Hz), from the last to be drunk to the first. */
const STAR = [1318.5, 1975.5, 2637, 3322];

export const VOICES = {
    lull(time, { bloop, pipe }) {
        const out = [], add = (at, graph, gain, seed, more = {}) => out.push({ at, graph, gain, seed, ...more });
        // The star: each of its voices swells and sinks by itself, and goes at one swallow (the last of them slowest).
        STAR.forEach((f, i) => {
            const gone = i ? GULPS[STAR.length - 1 - i] : GULPS[2] + 0.5, near = (0.55 + 0.25 * i) / (1 + 0.8 * i);
            for (const [apart, side] of [[1, -0.25], [1.0023, 0.25]]) add(0.02, pipe({ long: gone + 0.6, f: [[0, f * apart], [gone, f * apart], [gone + 0.35, 0.94 * f * apart, 0.3]], a: [[0, 0], [2.2, 0.30, 1.6], [6.0, 0.42, 2.5], [8.6, 1, 2.0], [gone, 0, 0.35]], second: 0.05 }), 0.030 * near, 50 + 2 * i, { pan: side });
        });
        // It swallows: a soft low drop, and a glow that goes down it.
        GULPS.forEach((t, i) => { add(t, bloop(0.22, 300 - 30 * i, 170), 0.12, 110 + i); add(t + 0.05, pipe({ long: 1.5, f: [[0, STAR[3 - i] / 4], [1.5, STAR[0] / 4]], a: [[0, 0], [0.25, 1], [1.5, 0]], second: 0.25 }), 0.045, 114 + i); });
        // What it carries now: the star's chord, two octaves down, that goes up with it.
        [[0, 1], [1, 0.7], [2, 0.5]].forEach(([i, loud]) => { const f = STAR[i] / 4; add(11.3, pipe({ long: 11.4, f: [[0, f], [6.5, f], [11.4, 2 * f]], a: [[0, 0], [2.0, 1], [6.5, 0.75], [10.0, 0.5], [11.4, 0]], second: 0.20, air: 0.03 }), 0.040 * loud, 130 + i, { pan: 0.25 * (i - 1) }); });
        // And there is a star.
        STAR.forEach((f, i) => { for (const [apart, side] of [[1, -0.3], [1.0019, 0.3]]) add(21.9 + 0.22 * i, pipe({ long: LONG - 21.9 - 0.22 * i, f: [[0, f * apart], [2, f * apart]], a: [[0, 0], [1.4, 1, 1.0], [2.2, 0.6, 0.6], [LONG - 22.0 - 0.22 * i, 0, 0.7]], second: 0.05 }), 0.034 * (0.55 + 0.25 * i) / (1 + 0.8 * i), 140 + 2 * i, { pan: side }); });
        return out.map((e) => ({ ...e, gain: (e.at < 9 ? 2.2 : e.at > 21 ? 1.9 : 1.5) * e.gain })); // (what comes before the touch, and after it is gone, is as near to the ear)
    },
};
