// The stag. Its roar comes up, holds, and goes to pieces at its end; its bark is short. In a rut it roars, another answers far off,
// and it runs at what it hears. Locked with another, bone strikes bone (motion/duel.js's clashes).
import { clashes } from "../../motion/duel.js";
const all = (times, f) => times.map((t, i) => f(t, i)).flat();
/** A stag's roar: it comes up, holds, and goes to pieces at its end. */
const roar = (throat, long, hard = 1, low = 1) => throat({ long: long + 0.5, f: [[0, 78 * low], [0.25, 112 * low, 0.35], [0.6 * long, 124 * low * hard, 0.5], [0.85 * long, 92 * low, 0.3], [long, 66 * low, 0.5]], a: [[0, 0], [0.02, 0.75, 0.22], [0.5 * long, 1, 0.5], [0.88 * long, 0.5, 0.3], [long, 0, 0.4]], f1: [[0, 300], [0.1, 560, 0.4], [0.75 * long, 480, 0.4], [long, 300, 0.4]], f2: [[0, 900], [0.15, 1080, 0.5], [0.8 * long, 860, 0.5]], rough: [[0, 0.1], [0.3, 0.3, 0.5], [0.75 * long, 0.62, 0.4]], vowel: 'o', tract: 0.82, breath: 0.35, open: 0.5, jitter: 0.03, shimmer: 0.16 });
const bark = (throat, low = 1) => throat({ long: 0.32, f: [[0, 120 * low], [0.02, 150 * low, 0.06], [0.1, 84 * low, 0.16]], a: [[0, 0], [0.005, 1, 0.03], [0.12, 0, 0.16]], f1: [[0, 420], [0.02, 640, 0.06], [0.1, 380, 0.14]], vowel: 'a', tract: 0.8, breath: 0.6, open: 0.48, sub: 0.3, jitter: 0.03 });
/** Breath let go, or taken in: [from, to] Hz. */
const sigh = (air, long, from, to, loud = 1) => air({ long: long + 0.1, f: [[0, from], [0.02, to, long]], a: [[0, 0], [0.01, loud, 0.25 * long], [0.35 * long, 0, 0.65 * long]], q: 1.1 });
export const SOUNDS = {
    'stag_roars+stag_answers': (time, { throat, air, tread, ground }) => [
        ...all([[10.2, 3.4, 0.95], [27.6, 4.4, 1.05], [57.2, 5, 1.1]], ([t, l, h], i) => [{ at: t - 0.9, graph: sigh(air, 0.75, 500, 900), gain: 0.12 }, { at: t, graph: roar(throat, l, h), gain: 0.62, seed: 3 + i, echo: 0.5 }, { at: t + l + 0.25, graph: sigh(air, 0.8, 900, 400), gain: 0.14 }]),
        ...all([14.6, 15.4, 16.2, 33.0], (t, i) => ({ at: t, graph: bark(throat, 1 - 0.03 * i), gain: 0.5, seed: 11 + i, echo: 0.5 })),
        ...all([[36, 3.2], [53, 2.6], [63, 4]], ([t, l], i) => ({ at: t, graph: roar(throat, l, 0.95, 0.9), gain: 0.3, seed: 31 + i, pan: 0.6, far: 0.72, echo: 0.9 })),
        ...all([43.8, 44.5, 50.6], (t, i) => ({ at: t + 0.1, graph: tread(0.3, ground, { hard: 1.2 }), gain: 0.35, seed: 41 + i })), ...all([45.2, 45.75, 46.3, 46.85, 47.4, 47.95, 48.5], (t, i) => ({ at: t, graph: air({ long: 0.5, f: [[0, 1800], [0.1, 3200 - 200 * (i % 3), 0.3]], a: [[0, 0], [0.01, 1, 0.12], [0.2, 0, 0.28]], q: 0.6, color: 'white' }), gain: 0.17, pan: i % 2 ? -0.4 : 0.4, seed: 51 + i })),
    ],
};
export const also = (act, { tread, ground }) => (act === 'stag_a' ? clashes({ tread, ground }) : []);
