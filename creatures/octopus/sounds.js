// What comes out of the octopus itself, under water: its breath, hardly; its suckers, that let go of what they held one after another, at each step its act has an arm take; and its going, a thump of water, twice more, each less.
// And who else is there: what bites it, that has no bones here to be read. Its arms on the sand and the rock are read off its motion (sound/touched.js, by what motion.js says of it); the sea about it is the place's.
import { kept } from '../../bodies/kept.js';
import { FROM, PUSHES, WHEN, bake } from './motion.js';
import { some } from '../../sound/kit.js';
const G = WHEN.gone;

export const VOICES = {
    octopus(time, { air, struck, bloop, swish }) {
        const out = [], { steps } = kept('octopus_act', FROM, bake);
        // Its suckers: each lets go with a small wet tick, a run of them as an arm is peeled off what it held.
        const peel = (at, long, n, loud, seed, pan = 0.3 * (some(seed, 0.31) - 0.5)) => { for (let i = 0; i < n; i++) { const u = (i + 0.5 * some(i + seed, 0.37)) / n; out.push({ at: at + long * u, graph: bloop(0.035 + 0.02 * some(i, 0.41), 230 + 220 * some(i + seed, 0.23) + 260 * u, 560 + 480 * u), gain: loud * (0.35 + 0.65 * some(i + seed, 0.67)) * (1 - 0.5 * u), pan, seed: 1 + (i + seed) % 17 }); } };
        steps.forEach(({ arm, from, until }, i) => { if (from > 6 && from < 32) peel(from + 0.02, 0.42 * (until - from), 9 + Math.floor(5 * some(i, 0.43)), 0.050, 3 * i + 1, 0.55 * Math.sin((arm + 0.5) * Math.PI / 4)); });
        peel(WHEN.bite + 0.12, 0.22, 16, 0.075, 66); peel(G - 0.02, 0.18, 14, 0.080, 71);
        // Its breath let out through its siphon, where it is near enough.
        for (const [t, long, loud] of [[3.9, 1.0, 0.075], [6.0, 0.9, 0.075], [11.9, 0.7, 0.045], [14.2, 0.7, 0.045], [19.9, 0.8, 0.060], [28.3, 0.7, 0.085], [30.2, 1.0, 0.075], [32.1, 1.0, 0.065]]) out.push({ at: t, graph: air({ long, f: [[0, 260], [0.35 * long, 420], [long, 230]], a: [[0, 0], [0.3 * long, 1], [long, 0]], q: 0.8, color: 'brown' }), gain: loud, seed: 3 + Math.round(10 * t) % 7 });
        // It is bitten: a thump of water, two jaws shut like a small box, and the one that bit gone back down over stone.
        { const B = WHEN.bite; out.push({ at: B - 0.02, graph: air({ long: 0.34, f: [[0, 140], [0.05, 760], [0.34, 200]], a: [[0, 0], [0.04, 1], [0.34, 0]], q: 0.6, color: 'brown' }), gain: 0.60, pan: 0.2, seed: 5 }, { at: B + 0.10, graph: struck({ freq: 640, hard: 0.0016, modes: [[1, 0.014, 1], [1.7, 0.009, 0.7], [2.6, 0.005, 0.4]] }), gain: 0.34, pan: 0.2, seed: 3 }, { at: B + 0.108, graph: struck({ freq: 105, hard: 0.008, color: 'brown', modes: [[1, 0.05, 1], [1.8, 0.03, 0.5]] }), gain: 0.30, pan: 0.2, seed: 6 }, { at: B + 0.32, graph: swish(0.34, 700, 380, 'pink', 0.8), gain: 0.12, pan: 0.25, seed: 8 }); }
        // It goes: each time its mantle shuts, a slug of water is thrown out behind it.
        for (const [i, [t, hard]] of PUSHES.entries()) out.push({ at: t, graph: air({ long: 0.62, f: [[0, 120], [0.06, 900], [0.25, 420], [0.62, 160]], a: [[0, 0], [0.025, 1], [0.16, 0.5], [0.62, 0]], q: 0.55, color: 'brown' }), gain: 0.95 * hard ** 1.3, pan: 0.25 - 0.35 * i, seed: 7 + i }, { at: t, graph: struck({ freq: 74, hard: 0.012, modes: [[1, 0.09, 1], [1.7, 0.05, 0.4]] }), gain: 0.28 * hard, pan: 0.25 - 0.35 * i, seed: 4 + i });
        return out.map((e) => ({ ...e, gain: e.gain * 2.0 / (1 + 0.8 * e.gain) }));
    },
};
