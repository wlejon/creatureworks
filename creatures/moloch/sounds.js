// What is heard of the thorny devil: hot wind over sand and through spinifex; its feet, dry and light, and the sand that runs down after them; its thorns, that click on each other as it goes;
// the small wet tick with which each ant goes; flies; a hawk that calls, and goes over, and over again; and then its feet, in more of a hurry than before.
import { some } from '../../sound/kit.js';

/** When each foot is set down (s, which leg), as its act has it: tools/staged.sh moloch limb '^leg[0-3]\.2$' 0 22.95 1378. */
const FALLS = [[0.08, 0], [0.50, 1], [0.67, 2], [1.08, 3], [1.25, 0], [1.67, 1], [1.83, 2], [2.25, 3], [2.43, 0], [2.83, 1], [3.02, 2], [3.42, 3], [3.60, 0], [4.00, 1], [4.18, 2], [4.60, 3], [4.77, 0], [5.18, 1], [5.35, 2], [5.78, 3], [6.03, 0], [6.50, 1], [6.80, 2], [7.25, 3], [7.97, 1], [8.25, 2],
    ...[0, 1, 2, 3, 4, 5, 6, 7].flatMap((k) => [[18.65 + 0.553 * k, 0], [18.67 + 0.553 * k, 3], [18.83 + 0.565 * k, 1], [18.88 + 0.56 * k, 2]])];
/** When the hawk is over it. */
const HAWK = [11.85, 14.35];

export const SOUNDS = {
    moloch(time, kit) {
        const { air, struck, swish, tread } = kit, ground = 'ash' /* (soft sand) */, out = [], add = (at, graph, gain, seed, more = {}) => out.push({ at, graph, gain, seed, ...more });
        for (const [t, long, loud] of [[0.1, 7, 0.060], [5.2, 8, 0.050], [12.2, 7.5, 0.070], [17.5, 5.5, 0.060]]) out.push(kit.weather.wind(t, long, loud, 260, 900));
        // (Spinifex: stiff blades, thin and high.)
        for (const [t, long, pan] of [[1.6, 3.2, 0.5], [7.4, 2.8, -0.5], [13.9, 3.4, 0.4], [19.4, 3.4, -0.3]]) add(t, air({ long, f: [[0, 3200], [0.45 * long, 5600], [long, 3400]], a: [[0, 0], [0.4 * long, 1], [long, 0]], q: 0.9, color: 'white' }), 0.012, 11 + Math.round(t), { pan });
        // Its feet; the sand after each; and now and then two thorns that touch.
        FALLS.forEach(([t, l], i) => {
            const pan = l < 2 ? -0.08 : 0.08, near = t < 3.5 || (t > 6.6 && t < 11) ? 1 : t > 18.6 ? 1.1 - 0.12 * (t - 18.6) : 0.75, hind = l % 2 ? 0.8 : 1;
            add(t, tread(0.05, ground, { hard: t > 18 ? 0.9 : 0.6, foot: 'claw' }), 0.16 * near * hind, 20 + i, { pan }); add(t + 0.04, swish(0.20, 4200, 2300, 'white', 0.8), 0.016 * near, 60 + i, { pan });
            for (let k = 0; k < 2; k++) if (some(3 * i + k, 0.37) > 0.45) add(t - 0.12 + 0.2 * some(i + 5 * k, 0.61), struck({ freq: 2300 + 1500 * some(i + k, 0.29), modes: [[1, 0.012, 1], [2.3, 0.007, 0.5]], hard: 0.001 }), 0.016 * near, 100 + 2 * i + k, { pan });
        });
        // Its tongue: an ant every half second or so while its head is down.
        for (let t = 7.45, k = 0; t < 11.05; k++, t += 0.42 + 0.3 * some(k, 0.47)) { add(t, tread(0.0015, 'mud', { hard: 0.6 }), 0.055, 170 + k); add(t + 0.07, struck({ freq: 3100 + 700 * some(k, 0.31), modes: [[1, 0.004, 1]], hard: 0.001 }), 0.018, 190 + k); }
        // Flies.
        for (const [t, long, hz, pan] of [[2.9, 1.5, 205, 0.7], [9.1, 1.2, 228, -0.7], [16.4, 1.7, 214, 0.5]]) add(t, { nodes: { f: kit.track([[0, hz], [0.4 * long, 1.12 * hz], [long, 0.92 * hz]]), a: kit.track([[0, 0], [0.4 * long, 1], [long, 0]]), o: { type: 'osc', wave: 'saw', freq: 'f' }, b: { type: 'filter', mode: 'bandpass', input: 'o', cutoff: 1100, q: 0.6, gain: 'a' } }, output: 'b', duration: long }, 0.018, 210 + Math.round(t), { pan });
        // The hawk: a thin falling cry from high up, and again; its wings, going over, once each way.
        const cry = (at, gain, far) => [[0, 0.75, 2650], [0.95, 0.60, 2480]].forEach(([d, long, f], i) => add(at + d, kit.throat({ long, f: [[0, 0.86 * f], [0.08, f], [0.5 * long, 0.93 * f], [long, 0.70 * f]], a: [[0, 0], [0.04, 1], [0.6 * long, 0.7], [long, 0]], vowel: 'i', tract: 0.35, breath: 0.4 }), gain, 220 + i + Math.round(at), { far, echo: 1, pan: 0.25 }));
        cry(10.35, 0.060, 0.5); cry(15.9, 0.034, 0.8);
        HAWK.forEach((t, i) => add(t - 0.75, air({ long: 1.5, f: [[0, 380], [0.72, 1250], [1.5, 300]], a: [[0, 0], [0.70, 1], [1.5, 0]], q: 0.6 }), i ? 0.075 : 0.13, 230 + i, { pan: i ? 0.3 : -0.2 }));
        // Its head goes down between its feet, and comes up again: sand pressed, thorns laid against thorns.
        for (const [t, loud] of [[11.95, 1], [15.8, 0.6]]) { add(t, { matter: 'rub', weight: 0.06, ground, long: 0.55 }, 0.070 * loud, 240 + Math.round(t)); for (let k = 0; k < 9; k++) add(t + 0.5 * some(k, 0.61), struck({ freq: 1900 + 1500 * some(k, 0.29), modes: [[1, 0.012, 1], [2.3, 0.007, 0.5]], hard: 0.001 }), 0.018 * loud, 250 + k); }
        return out.filter((e) => e.at >= 0 && e.at < time).map((e) => ({ ...e, gain: 2.3 * e.gain })); // (heard from as near as it is seen)
    },
};
