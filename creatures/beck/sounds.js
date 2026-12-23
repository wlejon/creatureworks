// What comes out of Beck itself: its call, three soft hollow notes with its head laid back, that goes out over the water; and from a long way off, when nothing more is thought of it, the same three.
// Its legs in the water and what runs off them, its feathers, its fans and its train are read off its motion (sound/touched.js, by what motion.js says of it).

/** Its call: a held note, one that falls, and one that is let go up. */
const call = ({ throat, pipe }, at, gain, far = 0, pan = 0) => [[0, 0.62, 392, 392, 384], [0.80, 0.50, 466, 452, 392], [1.46, 0.95, 392, 523, 519]].flatMap(([t, long, a, b, c], i) => { const F = [[0, 0.93 * a], [0.07, a], [0.45 * long, b], [long, c]], A = [[0, 0], [0.09, 0.8], [0.5 * long, 1], [0.8 * long, 0.55], [long, 0]], more = { pan, far }; return [
    { at: at + t, graph: throat({ long, f: F, a: A, vowel: 'u', tract: 0.9, breath: 0.35 }), gain, seed: 5 + i, ...more }, { at: at + t, graph: pipe({ long, f: F, a: A, second: 0.10, air: 0.07 }), gain: 0.55 * gain, seed: 9 + i, ...more }]; });

export const VOICES = { beck: (time, kit) => [...call(kit, 24.95, 0.17), ...call(kit, 30.15, 0.048, 0.85, 0.35)] };
