// Who is heard where the owl is: another of its kind, far off; and the vole under the snow, that it listens for. Of itself nothing comes: its feathers, its wings that are soft at their edges, its feet and its coming down in the snow are read off its motion (sound/touched.js).
import { LEAVE, TOUCH } from './motion.js';
import { some } from '../../sound/kit.js';

export const VOICES = {
    owl(time, { air, pipe }) {
        const out = [];
        // Another of its kind, a long way behind it among the trees: low soft hoots, each a little lower than the last. It is what makes it look round; and it calls again when all is done.
        for (const [from, n, loud] of [[0.12, 3, 0.022], [TOUCH + 6.55, 4, 0.018]]) for (let i = 0; i < n; i++) out.push({ at: from + 0.42 * i + 0.03 * some(i, 0.37), graph: pipe({ long: 0.30, f: [[0, 196 - 5 * i], [0.08, 212 - 6 * i], [0.30, 188 - 6 * i]], a: [[0, 0], [0.07, 1], [0.17, 0.75], [0.30, 0]], second: 0.22, air: 0.03 }), gain: loud * (0.75 + 0.25 * some(i, 0.61)), pan: -0.35, far: 0.7, seed: 3 + i });
        // It is under there: it gnaws, stops, runs a little, stops. Each time the owl has moved its head to hear it from somewhere else. And one squeak.
        for (const [from, to, every] of [[7.55, 8.35, 0.085], [9.15, 9.55, 0.075], [9.98, 10.38, 0.070], [10.75, 11.25, 0.066], [LEAVE + 1.0, LEAVE + 1.6, 0.080], [TOUCH - 0.95, TOUCH - 0.45, 0.066]]) for (let t = from, i = 0; t < to; t += every * (0.7 + 0.6 * some(i++, 0.53))) out.push({ at: t, graph: air({ long: 0.035, f: [[0, 1250 + 500 * some(i, 0.31)], [0.035, 800]], a: [[0, 0], [0.004, 1], [0.035, 0]], q: 1.3 }), gain: 0.012 * (0.5 + 0.5 * some(i, 0.29)), pan: 0.12, far: 0.4, seed: 1 + i % 13 });
        out.push({ at: TOUCH + 0.06, graph: pipe({ long: 0.075, f: [[0, 5200], [0.03, 6100], [0.075, 4700]], a: [[0, 0], [0.008, 1], [0.05, 0.6], [0.075, 0]], second: 0.10, air: 0.10 }), gain: 0.012, seed: 2 });
        // (A still morning: what is soft is lifted until it can be heard.)
        return out.map((e) => ({ ...e, gain: 7.4 * e.gain }));
    },
};
