// What is heard in each act (sounds.js makes it): [{ at, graph, gain, pan, seed, echo, far }...], at the times its own score has things happen.
import { air, pipe, raining, struck, throat, tread } from "./sounds.js";
import { hilled, ISLES } from "../motion/isle.js";
// ---- throats ----
/** A stag's roar: it comes up, holds, and goes to pieces at its end. */
const roar = (long, hard = 1, low = 1) => throat({ long: long + 0.5, f: [[0, 78 * low], [0.25, 112 * low, 0.35], [0.6 * long, 124 * low * hard, 0.5], [0.85 * long, 92 * low, 0.3], [long, 66 * low, 0.5]], a: [[0, 0], [0.02, 0.75, 0.22], [0.5 * long, 1, 0.5], [0.88 * long, 0.5, 0.3], [long, 0, 0.4]], f1: [[0, 300], [0.1, 560, 0.4], [0.75 * long, 480, 0.4], [long, 300, 0.4]], f2: [[0, 900], [0.15, 1080, 0.5], [0.8 * long, 860, 0.5]], rough: [[0, 0.1], [0.3, 0.3, 0.5], [0.75 * long, 0.62, 0.4]], vowel: 'o', tract: 0.82, breath: 0.35, open: 0.5, jitter: 0.03, shimmer: 0.16 });
const bark = (low = 1) => throat({ long: 0.32, f: [[0, 120 * low], [0.02, 150 * low, 0.06], [0.1, 84 * low, 0.16]], a: [[0, 0], [0.005, 1, 0.03], [0.12, 0, 0.16]], f1: [[0, 420], [0.02, 640, 0.06], [0.1, 380, 0.14]], vowel: 'a', tract: 0.8, breath: 0.6, open: 0.48, sub: 0.3, jitter: 0.03 });
/** A long low note of something as big as a hill. shape: [[u, how much higher]...] */
const groan = (long, f, bend, loud = 1, vowel = 'o') => throat({ long: long + 0.4, f: bend.map(([u, k]) => [u * long, f * k]), a: [[0, 0], [0.01, loud, 0.3 * long], [0.6 * long, 0, 0.42 * long]], vowel, tract: 0.42, breath: 0.5, open: 0.62, sub: 0.25, jitter: 0.02, shimmer: 0.12 });
/** Breath let go, or taken in: [from, to] Hz. */
const sigh = (long, from, to, loud = 1) => air({ long: long + 0.1, f: [[0, from], [0.02, to, long]], a: [[0, 0], [0.01, loud, 0.25 * long], [0.35 * long, 0, 0.65 * long]], q: 1.1 });
const all = (times, f) => times.map((t, i) => f(t, i)).flat();

export const VOICED = {
    'stag_roars+stag_answers': () => [
        ...all([[10.2, 3.4, 0.95], [27.6, 4.4, 1.05], [57.2, 5, 1.1]], ([t, l, h], i) => [{ at: t - 0.9, graph: sigh(0.75, 500, 900), gain: 0.12 }, { at: t, graph: roar(l, h), gain: 0.62, seed: 3 + i, echo: 0.5 }, { at: t + l + 0.25, graph: sigh(0.8, 900, 400), gain: 0.14 }]),
        ...all([14.6, 15.4, 16.2, 33.0], (t, i) => ({ at: t, graph: bark(1 - 0.03 * i), gain: 0.5, seed: 11 + i, echo: 0.5 })),
        ...all([[36, 3.2], [53, 2.6], [63, 4]], ([t, l], i) => ({ at: t, graph: roar(l, 0.95, 0.9), gain: 0.3, seed: 31 + i, pan: 0.6, far: 0.72, echo: 0.9 })),
        ...all([43.8, 44.5, 50.6], (t, i) => ({ at: t + 0.1, graph: tread(0.3, 'sedge', { hard: 1.2 }), gain: 0.35, seed: 41 + i })), ...all([45.2, 45.75, 46.3, 46.85, 47.4, 47.95, 48.5], (t, i) => ({ at: t, graph: air({ long: 0.5, f: [[0, 1800], [0.1, 3200 - 200 * (i % 3), 0.3]], a: [[0, 0], [0.01, 1, 0.12], [0.2, 0, 0.28]], q: 0.6, color: 'white' }), gain: 0.17, pan: i % 2 ? -0.4 : 0.4, seed: 51 + i })),
    ],
    isle_wakes: () => { const I = hilled(ISLES.isle_wakes); return [
        { at: 11.0, graph: groan(2.4, 41, [[0, 1], [0.4, 1.12], [1, 0.9]], 0.7), gain: 0.5 }, { at: 14.1, graph: sigh(1.3, 420, 180), gain: 0.5 },
        // (It gets up: all that has grown on it creaks; the ground shakes.)
        { at: 26.0, graph: groan(5.2, 36, [[0, 1], [0.35, 1.5], [0.6, 1.25], [1, 0.8]]), gain: 0.85, seed: 4, echo: 0.5 }, ...all([20.6, 21.3, 21.9, 22.3, 23.0, 23.4, 24.0, 24.3], (t, i) => ({ at: t + 1.3, graph: tread(0.9, 'litter', { hard: 1.3 }), gain: 0.7, seed: i + 1, pan: i % 2 ? -0.3 : 0.3 })), { at: 25.8, graph: air({ long: 6, f: [[0, 120], [0.1, 260, 2.5], [3.5, 110, 2.2]], a: [[0, 0], [0.1, 1, 1.4], [3, 0, 2.8]], color: 'brown', q: 0.5 }), gain: 0.8, echo: 0.3 },
        { at: 31.0, graph: groan(2.6, 48, [[0, 1], [0.3, 1.35], [1, 0.95]], 1, 'a'), gain: 0.6, seed: 8, echo: 0.8 }, { at: 41.0, graph: sigh(2.2, 320, 160), gain: 0.45 }, { at: 44.6, graph: groan(1.5, 58, [[0, 1], [0.5, 1.3], [1, 1.2]], 0.7), gain: 0.5 }, ...all(I.steps, (s, i) => ({ at: s.t - 0.03, graph: tread(1, 'litter', { long: 1.1 }), gain: 0.5, seed: 20 + (i % 9), pan: 0.25 * Math.sign(s.at[0]), echo: 0.15 })).filter((e) => e.at > 25), { at: 60.5, graph: groan(4.2, 44, [[0, 1], [0.25, 1.5], [0.55, 1.33], [1, 1]], 1, 'a'), gain: 0.7, seed: 9, echo: 0.9 },
    ]; },
    isle_rained: (time) => { const I = hilled(ISLES.isle_rained); return [
        ...all(I.steps, (s, i) => ({ at: s.t - 0.03, graph: tread(1, 'litter', { long: 1.1 }), gain: 0.48, seed: 20 + (i % 9), pan: 0.25 * Math.sign(s.at[0]), echo: 0.15 })),
        { at: 0, graph: raining({ long: time, a: [[0, 0], [10.6, 0.7, 2.2], [26.6, 0, 0.8], [56.8, 0.5, 2], [74, 0.25, 4]] }), gain: 0.2 },
        { at: 10.5, graph: groan(1.3, 60, [[0, 1], [0.6, 1.5], [1, 1.6]], 0.8, 'a'), gain: 0.5, seed: 2 }, { at: 22.6, graph: groan(1.1, 50, [[0, 1.1], [1, 0.8]], 0.6, 'u'), gain: 0.45, seed: 3 }, { at: 25.0, graph: sigh(1.2, 260, 700), gain: 0.45 }, { at: 26.25, graph: air({ long: 1.5, f: [[0, 900], [0.03, 420, 1.2]], a: [[0, 0], [0.01, 1, 0.08], [0.35, 0, 1.0]], q: 0.5 }), gain: 1.0, echo: 0.4 },
        // (The cloud has no voice; but two drops, when it is blown away, ring.)
        ...all([29.9, 30.8, 31.4], (t, i) => ({ at: t, graph: struck({ freq: [1250, 1050, 880][i], modes: [[1, 0.5, 0.5], [2.4, 0.2, 0.15]] }), gain: 0.2, pan: -0.5, echo: 0.6 })),
        { at: 39.4, graph: groan(0.8, 62, [[0, 1], [1, 1.2]], 0.5, 'u'), gain: 0.4 }, { at: 49.0, graph: groan(1.7, 52, [[0, 1], [0.5, 1.22], [1, 1.1]], 0.6, 'u'), gain: 0.45, seed: 6 }, { at: 51.4, graph: sigh(2.4, 420, 150), gain: 0.6 }, { at: 58.8, graph: groan(4.6, 46, [[0, 1], [0.3, 1.26], [0.6, 1.5], [1, 1.49]], 0.9, 'a'), gain: 0.6, seed: 7, echo: 0.8 },
    ]; },
    smoke_holds: () => { const coo = (long, f, bend, loud = 1.5, breath = 0.4) => throat({ long: long + 0.1, f: bend.map(([u, k]) => [u * long, f * k]), a: [[0, 0], [0.005, loud, 0.25 * long], [0.55 * long, 0, 0.45 * long]], vowel: 'u', tract: 1.7, breath, open: 0.86, jitter: 0.012, shimmer: 0.05 }), ring = (f, g = 0.5) => struck({ freq: f, modes: [[1, 1.8, g], [2.76, 0.7, 0.16 * g], [5.4, 0.25, 0.06 * g]], hard: 0.001 }), rush = (long, f) => air({ long: long + 0.1, f: [[0, f], [0.01, 0.4 * f, long]], a: [[0, 0], [0.005, 1, 0.05], [0.12 * long, 0, 0.85 * long]], q: 0.7 }); return [
        { at: 4.75, graph: rush(0.5, 1600), gain: 0.5 }, { at: 5.2, graph: air({ long: 3, f: [[0, 5200], [3, 3000]], a: [[0, 0], [0.05, 1, 0.3], [1, 0, 2]], q: 0.8, color: 'white' }), gain: 0.04 }, { at: 7, graph: air({ long: 6, f: [[0, 300], [5.5, 900]], a: [[0, 0], [0.1, 1, 3], [4, 0, 1.8]], q: 2 }), gain: 0.09 },
        { at: 11.9, graph: coo(0.5, 360, [[0, 1], [1, 1.35]]), gain: 0.2 }, { at: 13.7, graph: coo(0.7, 380, [[0, 1], [0.6, 1.4], [1, 1.2]]), gain: 0.2, seed: 2 }, { at: 16.2, graph: coo(1.2, 400, [[0, 1], [0.5, 1.5], [1, 1.42]]), gain: 0.22, seed: 3 },
        { at: 21.05, graph: rush(1.1, 2200), gain: 0.42, pan: 0.2 }, { at: 21.5, graph: coo(0.5, 560, [[0, 1.2], [1, 0.8]]), gain: 0.2, seed: 4 }, { at: 26.22, graph: rush(0.9, 2800), gain: 0.6, pan: 0.2 }, { at: 28.2, graph: coo(1.5, 430, [[0, 1], [0.3, 1.08], [1, 0.66]]), gain: 0.24, seed: 5 }, { at: 31.2, graph: coo(0.28, 520, [[0, 1], [1, 1.4]]), gain: 0.22, seed: 6 },
        { at: 32.4, graph: air({ long: 6.2, f: [[0, 400], [3, 800], [6, 500]], a: [[0, 0], [0.1, 1, 1.5], [4, 0, 2]], q: 2.5 }), gain: 0.1 }, { at: 34.4, graph: coo(1.6, 420, [[0, 1], [0.45, 1.5], [1, 1.49]]), gain: 0.24, seed: 7 },
        // (The seed rings a little wherever it is turned.)
        ...all([[33.2, 784], [34.6, 988], [35.7, 1175], [37.4, 988], [39.2, 1319], [39.9, 1568], [40.5, 1319], [41.3, 1175], [44.2, 988]], ([t, f], i) => ({ at: t, graph: ring(f), gain: 0.1, pan: 0.4 * Math.sin(2 * i), echo: 0.5, seed: i + 1 })), { at: 40.0, graph: coo(0.4, 640, [[0, 1], [1, 1.25]]), gain: 0.2, seed: 8 }, { at: 40.6, graph: coo(0.4, 640, [[0, 1], [1, 1.4]]), gain: 0.2, seed: 9 },
        { at: 47.0, graph: coo(1.6, 360, [[0, 1], [0.3, 1.06], [1, 0.75]], 0.9), gain: 0.22, seed: 10 }, { at: 49.8, graph: coo(1.0, 400, [[0, 1], [1, 1.25]], 0.8, 2), gain: 0.2, seed: 11 }, { at: 51.9, graph: air({ long: 6, f: [[0, 400], [1.5, 1200], [5.5, 700]], a: [[0, 0], [0.05, 1, 1.3], [2, 0, 3.6]], q: 1.4 }), gain: 0.16, pan: -0.3 }, ...all([[52.6, 988], [53.6, 1175], [54.8, 1568], [57.4, 1319], [60.5, 1976]], ([t, f], i) => ({ at: t, graph: ring(f), gain: 0.085 - 0.012 * i, pan: -0.5, echo: 0.8, seed: 20 + i })),
    ]; },
};
