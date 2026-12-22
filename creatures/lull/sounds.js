// What is heard of Lull: still water before it is day; its veils, that brush the air as they open; the star, a thin high chord as of glasses rubbed, that each swallow takes a voice from and
// that is heard in Lull from then on, low and warm; the water touched, and dripping from its nose; and, when there is a star again, the same chord, whole.
import { BEAT, GULPS, LONG, RINGS, flare } from './motion.js';
import { some } from '../../sound/kit.js';

/** The star's voices (Hz), from the last to be drunk to the first. */
const STAR = [1318.5, 1975.5, 2637, 3322];

export const SOUNDS = {
    lull(time, kit) {
        const { air, bloop, pipe, swish } = kit, out = [], add = (at, graph, gain, seed, more = {}) => out.push({ at, graph, gain, seed, ...more });
        for (const [t, long, loud] of [[0.1, 9, 0.034], [7.5, 9, 0.026], [15.5, 9.4, 0.036]]) out.push(kit.weather.wind(t, long, loud, 230, 620));
        // The lake: a small lap at its edge now and then, never in time.
        for (let k = 0, t = 0.7; t < LONG - 1; k++, t += 1.1 + 1.5 * some(k, 0.41)) { if (t > 8.2 && t < 12.6) continue; const up = 330 + 420 * some(k, 0.73); add(t, bloop(0.10 + 0.08 * some(k, 0.31), up, 1.5 * up), 0.020 + 0.016 * some(k, 0.57), 20 + k, { pan: 1.2 * (some(k, 0.83) - 0.5), far: 0.35, echo: 0.8 }); }
        // The star: each of its voices swells and sinks by itself, and goes at one swallow (the last of them slowest).
        STAR.forEach((f, i) => {
            const gone = i ? GULPS[STAR.length - 1 - i] : GULPS[2] + 0.5, near = (0.55 + 0.25 * i) / (1 + 0.8 * i);
            for (const [apart, side] of [[1, -0.25], [1.0023, 0.25]]) add(0.02, pipe({ long: gone + 0.6, f: [[0, f * apart], [gone, f * apart], [gone + 0.35, 0.94 * f * apart, 0.3]], a: [[0, 0], [2.2, 0.30, 1.6], [6.0, 0.42, 2.5], [8.6, 1, 2.0], [gone, 0, 0.35]], second: 0.05 }), 0.030 * near, 50 + 2 * i, { pan: side, echo: 1 });
        });
        // Its strokes: a breath of silk, deeper as its veils are wider.
        for (let k = 0, t = 2.2; t < 19.6; k++, t += 1 / (BEAT * 1.25)) { if (t > 8.0 && t < 12.0) continue; const wide = 0.45 + 0.55 * flare(t), near = t < 4 ? 0.35 : t > 17 ? 0.30 : 1; add(t, air({ long: 1.5, f: [[0, 420], [0.6, 1150 - 380 * wide], [1.5, 380]], a: [[0, 0], [0.55, 1], [1.5, 0]], q: 0.6 }), 0.060 * wide * near, 70 + k, { pan: 0.2 * Math.sin(1.7 * k), echo: 0.5 }); }
        add(11.95, { matter: 'ruffle', long: 1.5, often: 5, hz: 2300 }, 0.030, 90); add(11.9, air({ long: 2.2, f: [[0, 300], [0.7, 900], [2.2, 320]], a: [[0, 0], [0.6, 1], [2.2, 0]], q: 0.5 }), 0.090, 91, { echo: 0.6 });
        // The water touched; and each time it lets go.
        for (const [i, [, , t, much]] of RINGS.entries()) { add(t, bloop(0.16, 520, 980 - 120 * i), 0.085 * much, 100 + i, { echo: 1 }); add(t + 0.02, swish(0.5, 1500, 500, 'pink', 0.6), 0.020 * much, 104 + i, { echo: 0.7 }); }
        // It swallows: a soft low drop, and a glow that goes down it.
        GULPS.forEach((t, i) => { add(t, bloop(0.22, 300 - 30 * i, 170), 0.12, 110 + i, { echo: 0.6 }); add(t + 0.05, pipe({ long: 1.5, f: [[0, STAR[3 - i] / 4], [1.5, STAR[0] / 4]], a: [[0, 0], [0.25, 1], [1.5, 0]], second: 0.25 }), 0.045, 114 + i, { echo: 1 }); });
        for (let k = 0; k < 9; k++) { const up = 900 + 1500 * some(k, 0.37); add(11.75 + 2.6 * some(k, 0.61) ** 1.6, bloop(0.06, up, 1.7 * up), 0.030 * (0.4 + 0.6 * some(k, 0.29)), 120 + k, { pan: 0.4 * (some(k, 0.83) - 0.5), echo: 0.9 }); }
        // What it carries now: the star's chord, two octaves down, that goes up with it.
        [[0, 1], [1, 0.7], [2, 0.5]].forEach(([i, loud]) => { const f = STAR[i] / 4; add(11.3, pipe({ long: 11.4, f: [[0, f], [6.5, f], [11.4, 2 * f]], a: [[0, 0], [2.0, 1], [6.5, 0.75], [10.0, 0.5], [11.4, 0]], second: 0.20, air: 0.03 }), 0.040 * loud, 130 + i, { pan: 0.25 * (i - 1), echo: 1 }); });
        // And there is a star.
        STAR.forEach((f, i) => { for (const [apart, side] of [[1, -0.3], [1.0019, 0.3]]) add(21.9 + 0.22 * i, pipe({ long: LONG - 21.9 - 0.22 * i, f: [[0, f * apart], [2, f * apart]], a: [[0, 0], [1.4, 1, 1.0], [2.2, 0.6, 0.6], [LONG - 22.0 - 0.22 * i, 0, 0.7]], second: 0.05 }), 0.034 * (0.55 + 0.25 * i) / (1 + 0.8 * i), 140 + 2 * i, { pan: side, echo: 1 }); });
        return out.filter((e) => e.at >= 0 && e.at < time).map((e) => ({ ...e, gain: (e.at < 9 ? 2.2 : e.at > 21 ? 1.9 : 1.5) * e.gain })); // (what comes before the touch, and after it is gone, is as near to the ear)
    },
};
