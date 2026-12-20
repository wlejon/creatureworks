// The isle: a hill that wakes. Its voice is a long low note of something as big as a hill; everything grown on it creaks as it gets up;
// the ground shakes under each of its steps. Rained on, it groans and sighs; the cloud has no voice, but two drops ring as it is blown away.
import { hilled, ISLES } from "../../motion/isle.js";
const all = (times, f) => times.map((t, i) => f(t, i)).flat();
/** A long low note of something as big as a hill. bend: [[u, how much higher]...] */
const groan = (throat, long, f, bend, loud = 1, vowel = 'o') => throat({ long: long + 0.4, f: bend.map(([u, k]) => [u * long, f * k]), a: [[0, 0], [0.01, loud, 0.3 * long], [0.6 * long, 0, 0.42 * long]], vowel, tract: 0.42, breath: 0.5, open: 0.62, sub: 0.25, jitter: 0.02, shimmer: 0.12 });
const sigh = (air, long, from, to, loud = 1) => air({ long: long + 0.1, f: [[0, from], [0.02, to, long]], a: [[0, 0], [0.01, loud, 0.25 * long], [0.35 * long, 0, 0.65 * long]], q: 1.1 });
export const SOUNDS = {
    isle_wakes: (time, { throat, air, tread, ground }) => { const I = hilled(ISLES.isle_wakes); return [
        { at: 11.0, graph: groan(throat, 2.4, 41, [[0, 1], [0.4, 1.12], [1, 0.9]], 0.7), gain: 0.5 }, { at: 14.1, graph: sigh(air, 1.3, 420, 180), gain: 0.5 },
        // (It gets up: all that has grown on it creaks; the ground shakes.)
        { at: 26.0, graph: groan(throat, 5.2, 36, [[0, 1], [0.35, 1.5], [0.6, 1.25], [1, 0.8]]), gain: 0.85, seed: 4, echo: 0.5 }, ...all([20.6, 21.3, 21.9, 22.3, 23.0, 23.4, 24.0, 24.3], (t, i) => ({ at: t + 1.3, graph: tread(0.9, ground, { hard: 1.3 }), gain: 0.7, seed: i + 1, pan: i % 2 ? -0.3 : 0.3 })), { at: 25.8, graph: air({ long: 6, f: [[0, 120], [0.1, 260, 2.5], [3.5, 110, 2.2]], a: [[0, 0], [0.1, 1, 1.4], [3, 0, 2.8]], color: 'brown', q: 0.5 }), gain: 0.8, echo: 0.3 },
        { at: 31.0, graph: groan(throat, 2.6, 48, [[0, 1], [0.3, 1.35], [1, 0.95]], 1, 'a'), gain: 0.6, seed: 8, echo: 0.8 }, { at: 41.0, graph: sigh(air, 2.2, 320, 160), gain: 0.45 }, { at: 44.6, graph: groan(throat, 1.5, 58, [[0, 1], [0.5, 1.3], [1, 1.2]], 0.7), gain: 0.5 }, ...all(I.steps, (s, i) => ({ at: s.t - 0.03, graph: tread(1, ground, { long: 1.1 }), gain: 0.5, seed: 20 + (i % 9), pan: 0.25 * Math.sign(s.at[0]), echo: 0.15 })).filter((e) => e.at > 25), { at: 60.5, graph: groan(throat, 4.2, 44, [[0, 1], [0.25, 1.5], [0.55, 1.33], [1, 1]], 1, 'a'), gain: 0.7, seed: 9, echo: 0.9 },
    ]; },
    // (It asks the world for rain, on and off.)
    isle_rained: (time, { throat, air, tread, weather, struck, ground }) => { const I = hilled(ISLES.isle_rained); return [
        ...all(I.steps, (s, i) => ({ at: s.t - 0.03, graph: tread(1, ground, { long: 1.1 }), gain: 0.48, seed: 20 + (i % 9), pan: 0.25 * Math.sign(s.at[0]), echo: 0.15 })),
        { at: 0, graph: weather.rain({ long: time, a: [[0, 0], [10.6, 0.7, 2.2], [26.6, 0, 0.8], [56.8, 0.5, 2], [74, 0.25, 4]] }), gain: 0.2 },
        { at: 10.5, graph: groan(throat, 1.3, 60, [[0, 1], [0.6, 1.5], [1, 1.6]], 0.8, 'a'), gain: 0.5, seed: 2 }, { at: 22.6, graph: groan(throat, 1.1, 50, [[0, 1.1], [1, 0.8]], 0.6, 'u'), gain: 0.45, seed: 3 }, { at: 25.0, graph: sigh(air, 1.2, 260, 700), gain: 0.45 }, { at: 26.25, graph: air({ long: 1.5, f: [[0, 900], [0.03, 420, 1.2]], a: [[0, 0], [0.01, 1, 0.08], [0.35, 0, 1.0]], q: 0.5 }), gain: 1.0, echo: 0.4 },
        // (The cloud has no voice; but two drops, when it is blown away, ring.)
        ...all([29.9, 30.8, 31.4], (t, i) => ({ at: t, graph: struck({ freq: [1250, 1050, 880][i], modes: [[1, 0.5, 0.5], [2.4, 0.2, 0.15]] }), gain: 0.2, pan: -0.5, echo: 0.6 })),
        { at: 39.4, graph: groan(throat, 0.8, 62, [[0, 1], [1, 1.2]], 0.5, 'u'), gain: 0.4 }, { at: 49.0, graph: groan(throat, 1.7, 52, [[0, 1], [0.5, 1.22], [1, 1.1]], 0.6, 'u'), gain: 0.45, seed: 6 }, { at: 51.4, graph: sigh(air, 2.4, 420, 150), gain: 0.6 }, { at: 58.8, graph: groan(throat, 4.6, 46, [[0, 1], [0.3, 1.26], [0.6, 1.5], [1, 1.49]], 0.9, 'a'), gain: 0.6, seed: 7, echo: 0.8 },
    ]; },
};
