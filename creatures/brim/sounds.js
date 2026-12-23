// What comes out of the two of them themselves: what they say to each other, small round notes, no words; what they swallow; and, as the light comes to each of their fingers, a note, high and soft, like a wet rim rubbed, and a hum under it.
// What drips, on them and in the pool, and their soft feet on the stone are read off what happens (sound/touched.js, by what motion.js says of it).
import { FINGERS } from './body.js';
import { HIT1, WHEN, front } from './motion.js';

/** When the light comes to a finger, of the great one or the small one: the first time its front is past where that is rooted. */
const comes = (who, z) => { for (let t = WHEN.drinks; t < 36; t += 0.02) if (front[who](t) < z) return t + 0.12; return 99; };
/** The notes its fingers have: five to the octave, the foremost the highest. */
const NOTE = (i, of) => 392 * 2 ** ([0, 2, 4, 7, 9][i % 5] / 12 + Math.floor(i / 5)) * of;

export const VOICES = {
    brim(time, { bloop, pipe, swish, throat }) {
        const out = [], small = { pan: -0.15 }, say = (t, long, F, gain, more = {}) => { const f = F.map(([u, hz]) => [u * long, hz]), a = [[0, 0], [0.12 * long, 1], [0.55 * long, 0.8], [long, 0]]; out.push({ at: t, graph: throat({ long, f, a, vowel: 'u', tract: 0.42, breath: 0.30 }), gain, seed: 3 + Math.round(10 * t) % 17, ...more }, { at: t, graph: pipe({ long, f, a, second: 0.12, air: 0.10 }), gain: 0.6 * gain, seed: 5, ...more }); };
        // The first drop takes its breath away. What is said before: it asks the small one, and has hardly an answer; and after: it hums what it has, asks again; is answered; and both.
        say(HIT1 + 0.04, 0.17, [[0, 520], [0.4, 880], [1, 620]], 0.10);
        say(6.25, 0.55, [[0, 262], [0.4, 311], [1, 294]], 0.075); say(7.12, 0.40, [[0, 560], [0.3, 540], [1, 415]], 0.030, small); say(13.95, 0.30, [[0, 294], [1, 370]], 0.045);
        say(27.75, 0.60, [[0, 262], [0.5, 330], [1, 392]], 0.080); say(28.75, 0.34, [[0, 494], [1, 622]], 0.034, small); say(31.75, 0.62, [[0, 494], [0.35, 659], [0.6, 784], [1, 988]], 0.075, small); say(32.55, 0.28, [[0, 880], [1, 1047]], 0.05, small);
        say(34.1, 1.5, [[0, 294], [0.15, 330], [0.55, 392], [1, 392]], 0.075); say(34.5, 1.4, [[0, 587], [0.2, 659], [0.6, 784], [1, 784]], 0.048, small);
        // Its mouth takes in the drop; what it swallows goes down; what it gives comes up, and goes down the other.
        out.push({ at: WHEN.sips - 0.04, graph: swish(0.30, 500, 2100, 'pink', 1.3), gain: 0.10 }, { at: WHEN.sips + 0.20, graph: bloop(0.13, 300, 720), gain: 0.16 }, { at: 23.66, graph: bloop(0.17, 330, 170), gain: 0.14 }, { at: WHEN.drinks - 0.05, graph: bloop(0.16, 260, 480), gain: 0.16 }, { at: WHEN.drinks + 0.16, graph: bloop(0.12, 210, 330), gain: 0.10 });
        out.push({ at: WHEN.gives - 0.25, graph: bloop(0.10, 520, 820), gain: 0.05 }, { at: WHEN.small - 0.1, graph: bloop(0.11, 620, 1150), gain: 0.10, ...small }, { at: WHEN.small + 0.14, graph: bloop(0.07, 480, 700), gain: 0.05, ...small }, { at: WHEN.small + 0.30, graph: bloop(0.12, 560, 330), gain: 0.07, ...small });
        // The light comes to its fingers, one by one; and under them it hums.
        const sing = (who, of, gain, pan) => [...FINGERS].sort((a, b) => b.z - a.z).forEach((f, i) => { const hz = NOTE(14 - Math.floor(i / 2), of) * (i % 2 ? 1 : 1.003); out.push({ at: comes(who, f.z), graph: pipe({ long: 2.6, f: [[0, hz], [2.6, hz]], a: [[0, 0], [0.09, 1], [0.7, 0.45], [2.6, 0]], second: 0.10, air: 0.05 }), gain: gain * (0.6 + 0.6 * f.own), pan: pan + 0.35 * f.side, seed: 3 + i }); });
        sing('great', 1, 0.022, 0); sing('small', 2, 0.011, -0.2);
        const hum = (t, long, hz, gain) => out.push({ at: t, graph: pipe({ long, f: [[0, 0.98 * hz], [0.3 * long, hz], [long, hz]], a: [[0, 0], [0.35 * long, 1], [0.7 * long, 0.8], [long, 0]], second: 0.35, air: 0.03 }), gain, seed: 2 }); hum(24.6, 5.0, 98, 0.060); hum(24.9, 4.6, 147, 0.040); hum(31.6, 5.4, 98, 0.045); hum(31.8, 5.2, 196, 0.026);
        return out.map((e) => ({ ...e, gain: 1.75 * e.gain }));
    },
};
