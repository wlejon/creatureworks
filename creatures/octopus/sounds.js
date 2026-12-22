// What is heard of the octopus, under water: the reef, that crackles all day long with small claws shutting, and the swell going over it; its breath, hardly; each arm as its act has it go: suckers let go of what they held
// one after another, the arm drawn over the sand, and its end patted down; then what goes over, felt more than heard; and its going: a thump of water, twice more, each less; and its coming down, on the rock.
import { kept } from '../../bodies/kept.js';
import { FROM, PUSHES, WHEN, bake } from './motion.js';
import { some } from '../../sound/kit.js';
const G = WHEN.gone;

const stone = (time, kit) => {
    const { air, struck, bloop, swish } = kit, out = [], { steps } = kept('octopus_act', FROM, bake);
    // The swell, to and fro over the reef: low, and never the same twice; and under it the weight of the sea.
    for (let t = 0, i = 0; t < time; t += 3.1 + 1.6 * some(i, 0.37), i++) { const pan = 0.5 * (some(i, 0.29) - 0.5); out.push({ at: t, graph: air({ long: 5.2, f: [[0, 130], [2.2, 240 + 90 * some(i, 0.53)], [5.2, 120]], a: [[0, 0], [2.1, 1], [5.2, 0]], q: 0.5, color: 'brown' }), gain: 0.30 + 0.10 * some(i, 0.71), pan, seed: 1 + i }, { at: t + 0.4, graph: air({ long: 4.6, f: [[0, 48], [2.0, 82], [4.6, 44]], a: [[0, 0], [1.9, 1], [4.6, 0]], q: 0.7, color: 'brown' }), gain: 0.30, pan: -pan, seed: 40 + i }); }
    // Small claws shutting, all over it, near and far; they stop when it goes dark, and begin again.
    const snaps = Math.floor(time * 9); for (let i = 0; i < snaps; i++) { const t = time * (i + some(i, 0.417)) / snaps, hush = t > WHEN.shadow && t < WHEN.shadow + 2.6 ? 0.12 : 1, near = some(i, 0.733) ** 5; if (hush < 1 && some(i, 0.91) > 0.3) continue; out.push({ at: t, graph: struck({ freq: 2300 + 3600 * some(i, 0.271), hard: 0.0007, modes: [[1, 0.0035, 1], [1.83, 0.0022, 0.7], [2.9, 0.0015, 0.4]] }), gain: (0.010 + 0.062 * near) * hush, pan: 1.6 * (some(i, 0.613) - 0.5), far: 0.9 - 0.7 * near, seed: 1 + i % 19 }); }
    // Its suckers: each lets go with a small wet tick, a run of them as an arm is peeled off what it held.
    const peel = (at, long, n, loud, seed, pan = 0.3 * (some(seed, 0.31) - 0.5)) => { for (let i = 0; i < n; i++) { const u = (i + 0.5 * some(i + seed, 0.37)) / n; out.push({ at: at + long * u, graph: bloop(0.035 + 0.02 * some(i, 0.41), 230 + 220 * some(i + seed, 0.23) + 260 * u, 560 + 480 * u), gain: loud * (0.35 + 0.65 * some(i + seed, 0.67)) * (1 - 0.5 * u), pan, seed: 1 + (i + seed) % 17 }); } };
    // Each arm that goes: peeled off, drawn through the sand, its end patted down, and hold taken again.
    const near = (t) => (t < 7 ? 0.8 : t > 16.7 && t < 19.7 ? 0.55 : 1); steps.forEach(({ arm, from, until }, i) => {
        if (from < 6 || from > 32) return; const long = until - from, pan = 0.55 * Math.sin((arm + 0.5) * Math.PI / 4), n = near(from), landed = from > WHEN.down - 0.3 ? 0.7 : 1; peel(from + 0.02, 0.42 * long, 9 + Math.floor(5 * some(i, 0.43)), 0.050 * n, 3 * i + 1, pan);
        out.push({ at: from + 0.18 * long, graph: air({ long: 0.80 * long, f: [[0, 480], [0.35 * long, 1150 + 500 * some(i, 0.57)], [0.8 * long, 560]], a: [[0, 0], [0.16 * long, 0.55], [0.38 * long, 1], [0.8 * long, 0]], q: 0.6, color: 'pink' }), gain: 0.085 * n * landed, pan, seed: 11 + i });
        out.push({ at: until - 0.20 * long, graph: struck({ freq: 118 + 40 * some(i, 0.19), hard: 0.010, color: 'brown', modes: [[1, 0.045, 1], [1.9, 0.025, 0.5]] }), gain: 0.15 * n * landed, pan, seed: 5 + i % 13 }); for (let k = 0; k < 5; k++) out.push({ at: until - 0.19 * long + 0.035 * k + 0.02 * some(k + i, 0.37), graph: bloop(0.03, 520 + 180 * some(k + i, 0.47), 330), gain: 0.022 * n * (0.4 + 0.6 * some(k + i, 0.83)), pan, seed: 2 + (k + i) % 15 }); });
    for (const [at, long, n, loud, seed] of [[16.3, 0.6, 9, 0.040, 52], [18.1, 0.7, 6, 0.045, 57], [20.1, 0.5, 6, 0.040, 61], [20.9, 0.4, 5, 0.034, 63], [21.9, 0.5, 6, 0.036, 64], [22.88, 0.22, 16, 0.075, 66], [G - 0.02, 0.18, 14, 0.080, 71]]) peel(at, long, n, loud, seed);
    // Its arm down the hole: felt along stone.
    for (let i = 0; i < 9; i++) { const t = 19.0 + 0.41 * i + 0.2 * some(i, 0.37); out.push({ at: t, graph: swish(0.30 + 0.15 * some(i, 0.61), 520 + 200 * some(i, 0.23), 860, 'pink', 0.9), gain: 0.050 + 0.03 * some(i, 0.71), pan: 0.3, seed: 60 + i }); }
    // Its breath let out through its siphon, where it is near enough.
    for (const [t, long, loud] of [[3.9, 1.0, 0.075], [6.0, 0.9, 0.075], [11.9, 0.7, 0.045], [14.2, 0.7, 0.045], [19.9, 0.8, 0.060], [28.3, 0.7, 0.085], [30.2, 1.0, 0.075], [32.1, 1.0, 0.065]]) out.push({ at: t, graph: air({ long, f: [[0, 260], [0.35 * long, 420], [long, 230]], a: [[0, 0], [0.3 * long, 1], [long, 0]], q: 0.8, color: 'brown' }), gain: loud, seed: 3 + Math.round(10 * t) % 7 });
    // What goes over: the water pressed down before it.
    out.push({ at: WHEN.shadow - 0.25, graph: air({ long: 2.3, f: [[0, 42], [0.7, 78], [2.3, 38]], a: [[0, 0], [0.65, 1], [2.3, 0]], q: 0.9, color: 'brown' }), gain: 1.0, seed: 5 });
    // It goes.
    for (const [i, [t, hard]] of PUSHES.entries()) { out.push({ at: t, graph: air({ long: 0.62, f: [[0, 120], [0.06, 900], [0.25, 420], [0.62, 160]], a: [[0, 0], [0.025, 1], [0.16, 0.5], [0.62, 0]], q: 0.55, color: 'brown' }), gain: 0.95 * hard ** 1.3, pan: 0.25 - 0.35 * i, seed: 7 + i }, { at: t, graph: struck({ freq: 74, hard: 0.012, modes: [[1, 0.09, 1], [1.7, 0.05, 0.4]] }), gain: 0.28 * hard, pan: 0.25 - 0.35 * i, seed: 4 + i }); for (let k = 0; k < 9 - 3 * i; k++) out.push({ at: t + 0.12 + 0.05 * k + 0.03 * some(k, 0.37), graph: bloop(0.05, 380 + 420 * some(k + i, 0.59), 900 + 700 * some(k, 0.23)), gain: 0.032 * hard, pan: 0.3 - 0.4 * i, seed: 2 + k }); }
    // It comes down on the rock, softly, all of its weight; its arms after it, and hold.
    out.push({ at: WHEN.down - 0.02, graph: struck({ freq: 62, hard: 0.022, color: 'brown', modes: [[1, 0.13, 1], [1.6, 0.07, 0.5], [2.7, 0.03, 0.25]] }), gain: 0.42, pan: -0.2, seed: 9 }, { at: WHEN.down - 0.05, graph: air({ long: 0.9, f: [[0, 240], [0.12, 700], [0.9, 220]], a: [[0, 0], [0.09, 1], [0.9, 0]], q: 0.6, color: 'brown' }), gain: 0.38, pan: -0.2, seed: 13 });
    for (let i = 0; i < 14; i++) out.push({ at: WHEN.down + 0.02 + 0.055 * i, graph: bloop(0.04, 420 + 200 * some(i, 0.47), 300), gain: 0.050 * (0.4 + 0.6 * some(i, 0.83)), pan: -0.25, seed: 2 + i });
    // (All of it as loud as a film is, near -20 LUFS: what is quiet is brought up, and the few great blows not.)
    return out.filter((e) => e.at < time).map((e) => ({ ...e, gain: e.gain * 1.65 / (1 + 0.6 * e.gain) }));
};
export const SOUNDS = { octopus: stone };
