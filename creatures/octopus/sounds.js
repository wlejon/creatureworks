// What is heard of the octopus, under water: the reef, that crackles all day long with small claws shutting, and the swell going over it; its breath, hardly; suckers let go of rock one after another;
// then what goes over, felt more than heard; and its going: a thump of water, twice more, each less.
import { PUSHES, WHEN } from './motion.js';
import { some } from '../../sound/kit.js';
const G = WHEN.gone;

const stone = (time, kit) => {
    const { air, struck, bloop } = kit, out = [];
    // The swell, to and fro over the reef: low, and never the same twice.
    for (let t = 0, i = 0; t < time; t += 3.1 + 1.6 * some(i, 0.37), i++) out.push({ at: t, graph: air({ long: 5.2, f: [[0, 130], [2.2, 240 + 90 * some(i, 0.53)], [5.2, 120]], a: [[0, 0], [2.1, 1], [5.2, 0]], q: 0.5, color: 'brown' }), gain: 0.10 + 0.04 * some(i, 0.71), pan: 0.5 * (some(i, 0.29) - 0.5), seed: 1 + i });
    // Small claws shutting, all over it, near and far; they stop when it goes dark, and begin again.
    const snaps = Math.floor(time * 9); for (let i = 0; i < snaps; i++) { const t = time * (i + some(i, 0.417)) / snaps, hush = t > WHEN.shadow && t < WHEN.shadow + 2.6 ? 0.12 : 1, near = some(i, 0.733) ** 5; if (hush < 1 && some(i, 0.91) > 0.3) continue; out.push({ at: t, graph: struck({ freq: 2300 + 3600 * some(i, 0.271), hard: 0.0007, modes: [[1, 0.0035, 1], [1.83, 0.0022, 0.7], [2.9, 0.0015, 0.4]] }), gain: (0.004 + 0.030 * near) * hush, pan: 1.6 * (some(i, 0.613) - 0.5), far: 0.9 - 0.7 * near, seed: 1 + i % 19 }); }
    // Its suckers: each lets go with a small wet tick, a run of them as an arm is peeled off what it held.
    const peel = (at, long, n, loud, seed) => { for (let i = 0; i < n; i++) { const u = (i + 0.5 * some(i + seed, 0.37)) / n; out.push({ at: at + long * u, graph: bloop(0.035 + 0.02 * some(i, 0.41), 260 + 240 * some(i + seed, 0.23) + 260 * u, 620 + 500 * u), gain: loud * (0.35 + 0.65 * some(i + seed, 0.67)) * (1 - 0.5 * u), pan: 0.3 * (some(seed, 0.31) - 0.5), seed: 1 + (i + seed) % 17 }); } };
    for (const [at, long, n, loud, seed] of [[6.4, 0.7, 9, 0.010, 1], [6.9, 0.7, 8, 0.009, 7], [8.5, 0.4, 8, 0.007, 11], [9.4, 0.4, 7, 0.007, 15], [10.1, 0.35, 8, 0.007, 21], [10.9, 0.35, 7, 0.008, 25], [11.7, 0.35, 7, 0.006, 32], [12.5, 0.4, 8, 0.007, 36], [13.4, 0.35, 7, 0.007, 41], [14.3, 0.4, 8, 0.007, 45], [16.3, 0.6, 9, 0.012, 52], [18.1, 0.7, 6, 0.012, 57], [20.1, 0.5, 6, 0.010, 61], [22.88, 0.22, 16, 0.024, 66], [G - 0.02, 0.18, 14, 0.026, 71], [26.4, 0.5, 7, 0.008, 77], [27.2, 0.5, 7, 0.008, 83]]) peel(at, long, n, loud, seed);
    // Its breath let out through its siphon, where it is near enough.
    for (const [t, long, loud] of [[3.9, 1.0, 0.016], [6.0, 0.9, 0.016], [19.9, 0.8, 0.012], [28.3, 0.7, 0.020], [30.2, 1.0, 0.016]]) out.push({ at: t, graph: air({ long, f: [[0, 260], [0.35 * long, 420], [long, 230]], a: [[0, 0], [0.3 * long, 1], [long, 0]], q: 0.8, color: 'brown' }), gain: loud, seed: 3 + Math.round(10 * t) % 7 });
    // What goes over: the water pressed down before it.
    out.push({ at: WHEN.shadow - 0.25, graph: air({ long: 2.3, f: [[0, 42], [0.7, 78], [2.3, 38]], a: [[0, 0], [0.65, 1], [2.3, 0]], q: 0.9, color: 'brown' }), gain: 0.55, seed: 5 });
    // It goes.
    for (const [i, [t, hard]] of PUSHES.entries()) { out.push({ at: t, graph: air({ long: 0.62, f: [[0, 120], [0.06, 900], [0.25, 420], [0.62, 160]], a: [[0, 0], [0.025, 1], [0.16, 0.5], [0.62, 0]], q: 0.55, color: 'brown' }), gain: 0.50 * hard ** 1.3, pan: 0.25 - 0.35 * i, seed: 7 + i }, { at: t, graph: struck({ freq: 74, hard: 0.012, modes: [[1, 0.09, 1], [1.7, 0.05, 0.4]] }), gain: 0.10 * hard, pan: 0.25 - 0.35 * i, seed: 4 + i }); for (let k = 0; k < 9 - 3 * i; k++) out.push({ at: t + 0.12 + 0.05 * k + 0.03 * some(k, 0.37), graph: bloop(0.05, 380 + 420 * some(k + i, 0.59), 900 + 700 * some(k, 0.23)), gain: 0.011 * hard, pan: 0.3 - 0.4 * i, seed: 2 + k }); }
    // Its arms come down on the rock, and hold.
    for (let i = 0; i < 12; i++) out.push({ at: WHEN.down + 0.02 + 0.055 * i, graph: bloop(0.04, 420 + 200 * some(i, 0.47), 300), gain: 0.012 * (0.4 + 0.6 * some(i, 0.83)), pan: -0.25, seed: 2 + i });
    return out.filter((e) => e.at < time);
};
export const SOUNDS = { octopus: stone };
