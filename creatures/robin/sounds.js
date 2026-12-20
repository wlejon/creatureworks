// A robin. Its calls and its songs are an American robin's (sound/songs.js): `{ matter: 'bird', who: 'robin', says, of, count }`.
// As it forages it tuts now and then. Having a worm: startled, put out, sneezing; and in the end, as if nothing had happened, a song;
// another answers it, some way off. All the rest is what it touches: its hops, its bill in the soil, the worm sticking in its hole, its wings, its feathers.
import { PERCH } from "../../acts/birdspecs.js";
import { HELD, SAID, SPEC, TUGS } from "../../motion/forage.js";
import { clamp } from "../../sound/kit.js";
export const also = (act, { goes, time }) => (act === 'robin' ? goes.round(PERCH.robin.time, time, (t) => [4.72, 4.86].map((a, i) => ({ at: t + a, graph: { matter: 'bird', says: 'tut', of: 1 + i }, gain: 0.17, seed: 1 + i }))) : []);
export const SOUNDS = {
    robin_worm(time, { perched, swish }) {
        const on = (t) => (t < 43.3 ? 'soil' : 'grass'), pulled = [];
        for (const [from, to] of HELD) { const K = TUGS.filter((k) => k[0] > from && k[0] < to), P = [[0, 0]]; for (const [i, k] of K.entries()) { const was = TUGS[TUGS.indexOf(k) - 1], up = k[1] - (i ? was[1] : 0.05), t = k[0] - from, over = k.at(-1), hard = up > 0 ? Math.min(1, 0.35 + 1.6 * up / Math.sqrt(over)) : 0.1; P.push([t, 0.08], [t + 0.35 * over, hard], [t + over, 0.4 * hard]); } P.push([to - from, 0.5]); pulled.push({ at: from, graph: { matter: 'strain', pulls: P.filter((p, i) => !i || p[0] > P[i - 1][0]) }, gain: 0.085, seed: 3 + from }); }
        return [
            ...SAID.map(([at, says, of, count], i) => ({ at, graph: { matter: 'bird', who: 'robin', says, of, count }, gain: { song: 0.3, peek: 0.26, tut: 0.17 }[says], ...(at > 45 ? { pan: -0.75, far: 0.12, echo: 0.12 } : { pan: -0.04 }), seed: 1 + i })),
            { at: 4.3, graph: { matter: 'bird', says: 'song', of: 21, count: 4 }, gain: 0.055, pan: 0.75, far: 0.45, echo: 0.25, seed: 2 }, { at: 16.2, graph: { matter: 'bird', says: 'song', of: 22, count: 5 }, gain: 0.045, pan: 0.75, far: 0.45, echo: 0.25, seed: 3 }, { at: 42.9, graph: { matter: 'bird', says: 'song', of: 23, count: 4 }, gain: 0.065, pan: 0.75, far: 0.45, echo: 0.25, seed: 4 },
            // (It goes out of sight to the left; so do its feet.)
            ...perched(SPEC, SPEC.time, { on }).map((e) => ({ ...e, pan: e.pan - 0.75 * clamp((e.at - 43) / 2.5), gain: e.gain * (1 - 0.5 * clamp((e.at - 43) / 2.5)) })), { at: 37.14, graph: { matter: 'stab' }, gain: 0.17, seed: 4 }, ...pulled,
            { at: 13.0, graph: { matter: 'free' }, gain: 0.1, seed: 2 }, { at: 24.9, graph: { matter: 'free' }, gain: 0.2, seed: 1 }, { at: 34.57, graph: { matter: 'flop' }, gain: 0.2, seed: 2 }, { at: 35.3, graph: { matter: 'strain', pulls: [[0, 0], [0.3, 0.25], [0.6, 0.1], [0.9, 0.28], [1.3, 0.1], [1.4, 0]] }, gain: 0.035, seed: 5 },
            { at: 34.27, graph: { matter: 'flutter', beats: [[0, 0.8]] }, gain: 0.11, seed: 3 },
            // (Two little gasps, a longer one; and it goes off.)
            ...[[33.3, 0.14, 0.03], [33.65, 0.16, 0.045], [34.04, 0.2, 0.07]].map(([at, long, gain], i) => ({ at, graph: swish(long, 1900, 3600 + 500 * i), gain, seed: 1 + i })), { at: 34.285, graph: { matter: 'tsip' }, gain: 0.34, seed: 1 },
        ];
    },
};
