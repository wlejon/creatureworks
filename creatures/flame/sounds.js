// A fire: it flaps and ticks as high as it stands; the wind that blows on it; what its mouth says is breath.
import { FLAMES } from "../../acts/flames.js";
import { clamp } from "../../sound/kit.js";
export const SOUNDS = Object.fromEntries(Object.entries(FLAMES).map(([name, S]) => [name, (time, { air, throat }) => { const high = S.parts.tall, seen = high.filter((k) => k[0] < time), W = S.wind; return [
    { at: 0, graph: air({ long: time - 0.1, f: [[0, 260], [20, 200], [44, 330], [time - 0.2, 260]], a: [[0, 0], ...seen.filter((k) => k[0] > 0).map(([t, v, over]) => [t, clamp(1.5 * v) ** 1.5, Math.min(over, 0.6)])], color: 'brown', q: 0.5 }), gain: 0.5, seed: 3 },
    { at: 0, graph: { nodes: { a: { type: 'track', frames: [{ time: 0, value: 0.6 }, ...seen.filter((k) => k[0] > 0).map(([t, v]) => ({ time: t, value: 2 + 46 * clamp(v) }))] }, k: { type: 'impulses', shape: 'impulse', rate: 'a', jitter: 1, ampJitter: 0.95 }, r: { type: 'resonator', input: 'k', freq: 2100, modes: [{ ratio: 1, decay: 0.006, gain: 1 }, { ratio: 1.73, decay: 0.004, gain: 0.6 }, { ratio: 0.44, decay: 0.009, gain: 0.7 }] } }, output: 'r', duration: time - 0.1 }, gain: 0.35, seed: 5 },
    { at: 0, graph: air({ long: time - 0.1, f: W.map(([t, v]) => [t, 260 + 28 * v]), a: [[0, 0], ...W.slice(1).map(([t, v, , over]) => [t, clamp(v / 24) ** 1.3, over])], q: 1.2 }), gain: 0.75, pan: -0.25, seed: 7 },
    ...S.parts.mouth.filter((m) => m[1] >= 0.5 && m[0] < time - 1).map(([t, v], i) => ({ at: t, graph: throat({ long: 0.4, f: [[0, 420], [0.03, 620 + 160 * v, 0.14], [0.2, 430, 0.18]], a: [[0, 0], [0.01, v, 0.06], [0.16, 0, 0.2]], vowel: 'o', tract: 1.9, breath: 1.6, open: 0.75 }), gain: 0.2, seed: 11 + i })),
]; }]));
