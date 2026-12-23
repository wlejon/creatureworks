// What comes out of the thorny devil and of who else is there: the small wet tick with which each ant goes; flies; a hawk that calls, and goes over, and over again.
// Its feet, the sand and its thorns are read off its motion (sound/touched.js, by what motion.js says of it), and the hot wind is the world's (sound/scape.js).
import { some } from '../../sound/kit.js';

/** When the hawk is over it. */
const HAWK = [11.85, 14.35];

export const VOICES = {
    moloch(time, kit) {
        const { air, struck, tread } = kit, out = [], add = (at, graph, gain, seed, more = {}) => out.push({ at, graph, gain, seed, ...more });
        // Its tongue: an ant every half second or so while its head is down.
        for (let t = 7.45, k = 0; t < 11.05; k++, t += 0.42 + 0.3 * some(k, 0.47)) { add(t, tread(0.0015, 'mud', { hard: 0.6 }), 0.055, 170 + k); add(t + 0.07, struck({ freq: 3100 + 700 * some(k, 0.31), modes: [[1, 0.004, 1]], hard: 0.001 }), 0.018, 190 + k); }
        // Flies.
        for (const [t, long, hz, pan] of [[2.9, 1.5, 205, 0.7], [9.1, 1.2, 228, -0.7], [16.4, 1.7, 214, 0.5]]) add(t, { nodes: { f: kit.track([[0, hz], [0.4 * long, 1.12 * hz], [long, 0.92 * hz]]), a: kit.track([[0, 0], [0.4 * long, 1], [long, 0]]), o: { type: 'osc', wave: 'saw', freq: 'f' }, b: { type: 'filter', mode: 'bandpass', input: 'o', cutoff: 1100, q: 0.6, gain: 'a' } }, output: 'b', duration: long }, 0.018, 210 + Math.round(t), { pan });
        // The hawk: a thin falling cry from high up, and again; its wings, going over, once each way.
        const cry = (at, gain, far) => [[0, 0.75, 2650], [0.95, 0.60, 2480]].forEach(([d, long, f], i) => add(at + d, kit.throat({ long, f: [[0, 0.86 * f], [0.08, f], [0.5 * long, 0.93 * f], [long, 0.70 * f]], a: [[0, 0], [0.04, 1], [0.6 * long, 0.7], [long, 0]], vowel: 'i', tract: 0.35, breath: 0.4 }), gain, 220 + i + Math.round(at), { far, pan: 0.25 }));
        cry(10.35, 0.060, 0.5); cry(15.9, 0.034, 0.8);
        HAWK.forEach((t, i) => add(t - 0.75, air({ long: 1.5, f: [[0, 380], [0.72, 1250], [1.5, 300]], a: [[0, 0], [0.70, 1], [1.5, 0]], q: 0.6 }), i ? 0.075 : 0.13, 230 + i, { pan: i ? 0.3 : -0.2 }));
        return out.map((e) => ({ ...e, gain: 2.3 * e.gain })); // (heard from as near as it is seen)
    },
};
