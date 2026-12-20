// Birds' voices, note by note: each note is how its pitch and its loudness go, a few points of them, as a recording's are when they are read off it (trace.js).
//   whistled(sr, notes, seed) -> samples;   robin.song(seed, how many syllables), robin.tut(seed), robin.peek(seed) -> { notes, said: [[from, to]...] (when its bill is open) }
// A note: { t (s), of: [[ms, Hz, dB]...] }. Two at once are its two voices: a thrush has one in each side of its chest.
import { random } from "../lib/sound/noise.js";
import { plash } from "./voices.js";
import { MATTER, peaked } from "../lib/sound/matter.js";
const TAU = 2 * Math.PI;
export function whistled(sr, notes, seed, { tail = 0.1 } = {}) {
    const rnd = random(seed * 37 + 5), end = Math.max(...notes.map((n) => n.t + n.of.at(-1)[0] / 1000)), n = Math.ceil((end + 0.3) * sr), dry = new Float32Array(n);
    for (const { t, of } of notes) {
        const from = Math.floor(t * sr), long = of.at(-1)[0] / 1000, m = Math.floor(long * sr), ease = 1 - Math.exp(-1 / (0.0012 * sr)), shiver = 1 - Math.exp(-TAU * 160 / sr); let phase = TAU * rnd(), k = 0, f = Math.log(of[0][1]), a = 0, w = 0, h1 = 0, h2 = 0;
        for (let i = 0; i < m; i++) {
            const ms = 1000 * i / sr; while (k + 2 < of.length && ms > of[k + 1][0]) k++; const p = of[k], q = of[k + 1], u = Math.min(1, (ms - p[0]) / (q[0] - p[0] || 1));
            f += ease * (Math.log(p[1]) + (Math.log(q[1]) - Math.log(p[1])) * u - f); a += ease * (10 ** ((p[2] + (q[2] - p[2]) * u) / 20) * Math.min(1, i / (0.003 * sr), (m - i) / (0.004 * sr)) - a); w += shiver * (rnd() * 2 - 1 - w);
            const hz = Math.exp(f) * (1 + 0.012 * w); phase += TAU * hz / sr; const pull = 2 * Math.sin(Math.PI * hz / sr); h1 += pull * (rnd() * 2 - 1 - 0.3 * h1 - h2); h2 += pull * h1;
            dry[from + i] += a * (Math.sin(phase) + 0.028 * Math.sin(2 * phase + 0.6) + 0.008 * Math.sin(3 * phase) + 0.012 * h1);
        }
    }
    // (Out of doors: a little of it comes back off whatever stands about, dulled, for a tenth of a second or two.)
    const out = dry.slice(), taps = Array.from({ length: 34 }, () => { const s = 0.006 + 0.2 * rnd() ** 1.3; return [Math.round(s * sr), tail * Math.exp(-s / 0.07) * (rnd() < 0.5 ? -1 : 1) * (0.5 + rnd())]; }), soft = 1 - Math.exp(-TAU * 3800 / sr); let y = 0; const dull = dry.map((v) => (y += soft * (v - y)));
    for (const [d, g] of taps) for (let i = d; i < n; i++) out[i] += g * dull[i - d];
    return peaked(out);
}
/** What an American robin sings: short syllables of two or three whistles, low and round, each snapped down to its pitch or flicked off it; four or five to a phrase, up and down by turns: cheerily, cheer up, cheerio. */
const SYLLABLES = {
    cheerup: [[0, [[0, 3180, -22], [7, 2900, -8], [15, 2700, -3], [28, 2590, -4], [50, 2500, -9], [72, 2330, -12], [100, 2220, -11], [124, 2090, -20]]], [0.172, [[0, 3260, -20], [9, 2860, -7], [20, 2670, -3], [36, 2570, -10]]], [0.216, [[0, 2560, -14], [8, 2780, -3], [20, 2890, -4], [72, 2860, -5], [90, 2740, -18]]]],
    cheerily: [[0, [[0, 2420, -20], [18, 2570, -5], [44, 2510, -2], [74, 2530, -1], [94, 2400, -7], [102, 2230, -20]]], [0.122, [[0, 2440, -14], [12, 2570, -3], [38, 2530, 0], [76, 2470, -4], [88, 2330, -16]]], [0.226, [[0, 1900, -18], [10, 2020, -10], [46, 2085, -8], [62, 2060, -13], [72, 1930, -22]]]],
    chup: [[0, [[0, 2480, -18], [8, 2720, -4], [24, 2650, -1], [42, 2470, -8], [48, 2380, -20]]], [0.056, [[0, 3230, -20], [8, 3060, -8], [28, 2910, -5], [44, 2830, -16]]]],
    cheerio: [[0, [[0, 2720, -20], [20, 2800, -7], [42, 2890, -4], [58, 3080, -6], [70, 3300, -18]]], [0.068, [[0, 2620, -14], [12, 2360, -7], [26, 2210, -9], [38, 2300, -8], [52, 2520, -1], [104, 2400, -4], [134, 2320, -15]]], [0.212, [[0, 2340, -14], [26, 2240, -7], [42, 2110, -13], [50, 2030, -22]]]],
    cheeray: [[0, [[0, 2880, -18], [12, 2620, -9], [24, 2440, -8], [50, 2480, -4], [68, 2580, -2], [138, 2570, -3], [152, 2460, -14]]], [0.16, [[0, 3480, -18], [10, 3300, -6], [28, 3150, -3], [58, 3040, -6], [72, 2880, -15]]], [0.236, [[0, 2600, -14], [8, 2450, -6], [18, 2400, -15]]]],
    chew: [[0, [[0, 2420, -18], [14, 2550, -4], [36, 2510, -1], [68, 2290, -4], [88, 2210, -14]]]],
};
const varied = (notes, rnd, t, loud = 0) => { const own = 1 + 0.02 * (rnd() - 0.5), pace = 1 + 0.06 * (rnd() - 0.5); return notes.map(([at, of]) => ({ t: t + at * pace, of: of.map(([ms, hz, db]) => [ms * pace, hz * own, db + loud]) })); };
const ended = (notes) => Math.max(...notes.map((n) => n.t + n.of.at(-1)[0] / 1000));
export const robin = {
    song(seed, count = 4) {
        const rnd = random(seed * 71 + 3), names = Object.keys(SYLLABLES), notes = [], said = []; let t = 0, last = '', back = '';
        for (let i = 0; i < count; i++) { let name; do name = names[Math.floor(rnd() * names.length)]; while (name === last || name === back || (name === 'chew' && (i === 0 || i === count - 1))); back = last; last = name; const now = varied(SYLLABLES[name], rnd, t, i ? 0 : -2); for (const { of } of now) { const e = of.at(-1); if (e[1] < 3250) e[1] *= 0.87; /* (each is let drop as it is cut off) */ } notes.push(...now); said.push([t, ended(now)]); t = ended(now) + 0.2 + 0.11 * rnd(); }
        return { notes, said };
    },
    /** Put out: a short low hard note. */
    tut(seed) { const rnd = random(seed * 53 + 1), notes = varied([[0, [[0, 1980, -14], [4, 2230, -3], [10, 2180, 0], [18, 2020, -5], [27, 1820, -18]]], [0.002, [[0, 2420, -14], [5, 2560, -5], [12, 2510, -5], [20, 2640, -18]]], [0.004, [[0, 3150, -16], [5, 2920, -10], [14, 2740, -16]]]], rnd, 0); return { notes, said: [[0, 0.03]] }; },
    /** Startled: a sharp high one, off a low one. */
    peek(seed) { const rnd = random(seed * 59 + 2), notes = varied([[0, [[0, 4150, -14], [6, 4400, -6], [15, 4330, -8], [24, 4000, -18]]], [0, [[0, 2080, -16], [8, 2200, -10], [18, 2210, -13], [24, 2500, -20]]], [0.001, [[0, 6420, -20], [7, 6580, -13], [16, 6450, -17], [22, 6200, -24]]], [0.02, [[0, 2960, -12], [7, 3110, -5], [18, 3520, -4], [30, 4050, -6], [36, 4260, -8], [42, 3700, -7], [50, 2850, -8], [58, 2150, -18]]], [0.02, [[0, 3420, -14], [5, 3250, -6], [11, 2760, -4], [22, 2810, 0], [40, 2790, -1], [48, 2560, -8], [54, 2300, -18]]]], rnd, 0); return { notes, said: [[0, 0.08]] }; },
};
/** A ruby-throated hummingbird: thin dry chips, each over before it is begun; run together when it is put out. */
export const hummer = {
    chip(seed, count = 1) { const rnd = random(seed * 67 + 5), notes = []; let t = 0; for (let i = 0; i < count; i++) { notes.push(...varied([[0, [[0, 7900, -16], [3, 6900, -2], [8, 5600, 0], [14, 4500, -5], [21, 3900, -18]]], [0.001, [[0, 9800, -20], [4, 9000, -9], [10, 8200, -12], [16, 7600, -24]]]], rnd, t, i ? -1 : 0)); t += 0.075 + 0.05 * rnd(); } return { notes, said: notes.map((n) => [n.t, n.t + 0.02]) }; },
};
/** (As one of matter.js's: { matter: 'bird', who: 'robin', says: 'song', of: its seed, count }) */
MATTER.bird = (sr, { who = 'robin', says = 'song', of = 1, count }, seed) => whistled(sr, ({ robin, hummer })[who][says](of, count).notes, seed);
MATTER.plash = (sr, how, seed) => peaked(plash(sr, seed));
MATTER.notes =(sr, { notes }, seed) => whistled(sr, notes, seed);
