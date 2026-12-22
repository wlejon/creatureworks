// What is heard of the pangolin: soft steps, two and two; its nose, which is never quiet; claws in dry earth; a fruit that comes down beside it; and its
// plates: a dry slither as it rolls up, a creak now and then as it lies there and breathes, a whole rattle of them as it shakes itself.
import { FALLS, STROKES, TIMES, shaking } from './motion.js';

/** Plates of horn sliding over each other: many small dry knocks, each a plate, none of them a note; `much` how thick they come (a second), as keys. */
const plates = ({ track }, long, much, low = 1750, grain = 1) => ({ layers: {
    knocks: { nodes: { r: track(much), k: { type: 'impulses', shape: 'impulse', rate: 'r', jitter: 1, ampJitter: 0.95 }, p: { type: 'resonator', input: 'k', freq: low, modes: [{ ratio: 1, decay: 0.010 * grain, gain: 0.55 }, { ratio: 1.83, decay: 0.007 * grain, gain: 0.45 }, { ratio: 3.1, decay: 0.004 * grain, gain: 0.30 }] } }, output: 'p' },
    slides: { gain: 0.16, nodes: { a: track(much.map(([t, v, over]) => [t, v / 260, ...(over === undefined ? [] : [over])])), n: { type: 'noise', color: 'pink' }, b: { type: 'filter', mode: 'bandpass', input: 'n', cutoff: 1.9 * low, q: 0.7, gain: 'a' } }, output: 'b' } }, duration: long });

export const SOUNDS = {
    pangolin(time, kit) {
        const { ground, tread, air, track } = kit, out = [], { DIG, HIT, BALL, OUT, UP, SHAKE, GO, EAT } = TIMES, add = (at, graph, gain, seed, pan = 0) => out.push({ at, graph, gain, seed, pan });
        FALLS.forEach((f, i) => { add(f.t, tread(0.085, ground, { hard: 0.45 * f.hard, long: 0.4, foot: 'pad' }), 0.075, 3 + i, 0.06 * f.side); add(f.t + 0.03, plates(kit, 0.16, [[0, 0], [0.01, 75, 0.03], [0.05, 0, 0.09]], 2300), 0.010, 40 + i); });
        // Its nose: two or three short breaths in, and one out.
        const sniff = (t, many, loud, k) => { for (let i = 0; i < many; i++) add(t + 0.17 * i + 0.02 * Math.sin(5 * i + k), air({ long: 0.11, f: [[0, 1500], [0.01, 3100, 0.07]], a: [[0, 0], [0.008, 1, 0.03], [0.05, 0, 0.055]], q: 0.7, color: 'white' }), loud * (0.7 + 0.3 * Math.sin(3 * i + k) ** 2), 70 + 9 * k + i, 0.05); add(t + 0.17 * many + 0.08, air({ long: 0.30, f: [[0, 1500], [0.03, 800, 0.25]], a: [[0, 0], [0.02, 0.8, 0.06], [0.09, 0, 0.20]], q: 0.6 }), 0.7 * loud, 71 + 9 * k); };
        [[0.9, 3], [2.1, 2], [3.7, 4], [4.9, 3], [6.35, 4], [7.05, 3], [9.62, 3], [OUT + 0.55, 2], [OUT + 1.05, 4], [GO + 1.5, 3], [GO + 3.4, 3]].forEach(([t, n], k) => sniff(t, n, t > OUT && t < UP ? 0.022 : 0.016, k));
        // Its claws: they strike, and drag what they have loosened back under it, and it patters down behind.
        STROKES.forEach((s, i) => { add(s.t - 0.01, tread(0.035, ground, { hard: 1.3, foot: 'claw' }), 0.105 + 0.03 * Math.sin(3.1 * i), 200 + i, 0.08 * s.side); add(s.t + 0.02, { matter: 'rub', weight: 0.10, ground, long: 0.17 }, 0.075, 230 + i, 0.08 * s.side); for (let k = 0; k < 3; k++) add(s.t + 0.24 + 0.07 * k, tread(0.002, ground, { hard: 0.8 }), 0.016, 260 + 3 * i + k); });
        for (const [t] of DIG) add(t + 0.1, plates(kit, 1.8, [[0, 0], [0.1, 45, 0.2], [1.2, 0, 0.5]], 2100), 0.012, 90 + Math.round(t));
        // (A tongue makes next to no sound: a small wet tick now and then, close by.)
        for (let t = EAT[0] + 0.35, k = 0; t < EAT[1] - 0.2; t += 0.37, k++) if (k % 3 !== 1) add(t, tread(0.001, 'mud', { hard: 0.5 }), 0.007, 300 + k);
        // The fruit.
        for (const [t, loud, w] of [[0, 0.30, 0.05], [0.225, 0.14, 0.03], [0.34, 0.08, 0.02], [0.395, 0.045, 0.012]]) add(HIT + t, tread(w, ground, { hard: 1.2 }), loud, 330 + Math.round(100 * t), 0.2); add(HIT + 0.40, { matter: 'rub', weight: 0.03, ground, long: 0.7 }, 0.018, 341, 0.18);
        // It rolls up: a huff, all its plates at once, and the thud of ten kilos going over.
        add(HIT + 0.06, air({ long: 0.55, f: [[0, 900], [0.05, 2300, 0.2], [0.3, 1300, 0.2]], a: [[0, 0], [0.02, 1, 0.08], [0.16, 0, 0.36]], q: 0.55, color: 'white' }), 0.050, 351);
        add(HIT + 0.10, plates(kit, 1.7, [[0, 0], [0.02, 320, 0.12], [0.45, 120, 0.25], [0.8, 0, 0.75]], 1500, 1.2), 0.075, 352); add(HIT + 0.60, tread(0.30, ground, { hard: 0.6, foot: 'pad' }), 0.20, 353); add(HIT + 0.66, { matter: 'rub', weight: 0.3, ground, long: 0.6 }, 0.055, 354); add(HIT + 1.12, tread(0.12, ground, { hard: 0.4, foot: 'pad' }), 0.05, 355);
        // It lies there and breathes, and its plates give a little with it.
        for (let t = BALL + 1.0, k = 0; t < OUT + 0.2; t += 1 / 0.42, k++) { add(t, air({ long: 1.0, f: [[0, 700], [0.3, 1050, 0.4], [0.75, 650, 0.25]], a: [[0, 0], [0.05, 0.9, 0.35], [0.45, 0, 0.5]], q: 0.6 }), 0.011, 360 + k); add(t + 0.2, plates(kit, 0.5, [[0, 0], [0.05, 14, 0.1], [0.3, 0, 0.15]], 1900), 0.012, 370 + k); }
        for (const [t, long, much, loud] of [[OUT - 0.9, 0.7, 60, 0.020], [OUT, 0.9, 90, 0.024], [UP - 1.10, 1.0, 80, 0.024], [UP - 0.35, 1.7, 150, 0.040]]) add(t, plates(kit, long, [[0, 0], [0.08, much, 0.25 * long], [0.5 * long, 0, 0.45 * long]], 1700), loud, 380 + Math.round(2 * t));
        // It gets up: its tail goes out along the ground and bears down on it, its feet are set one after the other, and then all its weight comes onto them.
        add(UP - 0.95, { matter: 'rub', weight: 0.15, ground, long: 0.8 }, 0.034, 392); add(UP - 0.10, { matter: 'rub', weight: 0.30, ground, long: 0.55 }, 0.050, 393); add(UP + 0.22, tread(0.10, ground, { hard: 0.5, long: 0.4, foot: 'pad' }), 0.07, 390, 0.05); add(UP + 0.34, tread(0.09, ground, { hard: 0.5, long: 0.4, foot: 'pad' }), 0.06, 391, -0.05);
        add(UP + 1.08, tread(0.20, ground, { hard: 0.45, long: 0.4, foot: 'pad' }), 0.095, 394); add(UP + 1.12, plates(kit, 0.35, [[0, 0], [0.01, 160, 0.05], [0.08, 0, 0.22]], 1650), 0.028, 395);
        // It shakes: to and fro some six times a second, each way a clatter of its own.
        for (let t = SHAKE + 0.02, k = 0; t < SHAKE + 1.05; t += 1 / 12.8, k++) { const much = shaking(t + 0.03); if (much > 0.05) add(t, plates(kit, 0.12, [[0, 0], [0.006, 700 * much, 0.02], [0.03, 0, 0.07]], 1550 + 130 * (k % 2), 1.3), 0.085 * much ** 0.7, 400 + k, k % 2 ? 0.05 : -0.05); }
        add(SHAKE + 1.12, air({ long: 0.5, f: [[0, 1300], [0.04, 750, 0.35]], a: [[0, 0], [0.03, 0.9, 0.08], [0.15, 0, 0.32]], q: 0.6 }), 0.022, 430);
        return out.filter((e) => e.at >= 0);
    },
};
