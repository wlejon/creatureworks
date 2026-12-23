// What a place sounds of with nobody in it, and what it does to whatever is heard there. Each place is told once: what goes on about it (lib/sound/goes.js's, found from recordings), how loud each is where one stands, and how much the place gives back.
//   SCAPES[where] = { around: [[what: one of FOUND's or 'cricket', dB, pan, hz]...], space }        space: { gone (s it takes to die away by 60 dB), about (how much of it, against what comes straight), far: [[s, how much]...] what comes back whole from hills or walls }
//   around(where, light, long, { wind }, seed) -> [left, right]        wind(t): m/s, where an act has a wind of its own (its motion.js: WIND[act]): all that the wind moves goes as that does
//   given(left, right, space)       the place gives back what was heard in it, laid into the same two
//   FULL: what a full swing (1, over time) is, in dB as they are measured in air. One scale for all that is heard: a step in leaves at 3 m is some 50, a wood on a still evening 35 to 40.
// (How loud each is is what such places are known to measure, to some 5 dB: not found from recordings, whose makers turned them up as they liked.)
import { FOUND } from '../lib/sound/found.js'; import { goes } from '../lib/sound/goes.js'; import { sheet } from '../lib/sound/known.js'; import { random } from '../lib/sound/noise.js'; import { RATE } from './kit.js'; import * as voices from './voices.js';
export const FULL = 74; const TAU = 2 * Math.PI;
// (Under an open sky nothing comes back: there is no roof to it, and no wall. Trunks give back a little, soon gone; hills one echo each; only a room, a cave and the sea ring.)
const OPEN = { gone: 0.1, about: 0 }, WOOD = { gone: 0.4, about: 0.025 }, HILLS = { gone: 0.1, about: 0, far: [[1.3, 0.020], [2.1, 0.014], [2.75, 0.010]] };
export const SCAPES = {
    plain: { around: [['wind', 38, -0.3]], space: OPEN }, garden: { around: [['wind', 30, 0.2], ['wind in trees', 30, -0.4]], space: OPEN },
    fen: { around: [['wind in trees', 38, 0.35], ['wind', 34, -0.4]], space: OPEN }, moor: { around: [['wind', 42, -0.35]], space: HILLS },
    wood: { around: [['wind in trees', 38, -0.45], ['wind', 30, 0.3]], space: WOOD }, canopy: { around: [['wind in trees', 43, 0.4], ['wind', 32, -0.25]], space: WOOD },
    ash: { around: [['wind', 41, 0], ['fire', 27, 0.35]], space: OPEN }, snow: { around: [['wind', 38, -0.3]], space: HILLS }, clouds: { around: [['wind', 45, -0.25]], space: { gone: 0.1, about: 0 } },
    shore: { around: [['waves', 48, 0.2], ['wind', 38, -0.35]], space: { gone: 0.1, about: 0, far: [[0.35, 0.03]] } }, flats: { around: [['wind', 37, -0.35], ['waves', 32, 0.35]], space: OPEN },
    spires: { around: [['wind', 43, -0.35]], space: { gone: 0.8, about: 0.015, far: [[0.45, 0.06], [0.95, 0.04], [1.7, 0.025]] } }, pond: { around: [['stream', 34, 0.2], ['wind', 28, -0.3], ['cricket', 30, 0.6, 5000]], space: OPEN },
    night: { around: [['cricket', 36, -0.6, 4150], ['cricket', 32, 0.65, 4680], ['wind', 30, 0]], space: OPEN }, room: { around: [['wind', 20, 0]], space: { gone: 0.4, about: 0.12 } }, sea: { around: [], space: { gone: 1.6, about: 0.2 } }, hive: { around: [], space: { gone: 0.1, about: 0.12 } },
};
export const scapeOf = (where, light) => SCAPES[light === 'night' || light === 'moon' ? 'night' : light === 'room' || light === 'hive' || light === 'pond' ? light : where] ?? SCAPES.plain;
const MOVED = ['wind', 'wind in trees'];
/** How the wind goes where nobody says: never still, never twice alike. */
const breeze = (seed) => { const r = random(seed), W = [0.043, 0.071, 0.13, 0.29].map((hz, i) => [TAU * hz * (0.8 + 0.4 * r()), TAU * r(), [1, 0.8, 0.5, 0.3][i]]); return (t) => Math.exp(0.32 * W.reduce((s, [w, p, a]) => s + a * Math.sin(w * t + p), 0)); };

const KEPT = new Map();
export function around(scape, long, { wind } = {}, seed = 1) {
    const key = JSON.stringify([scape.around, scape.cracks, long, seed]); if (!wind && KEPT.has(key)) return KEPT.get(key);
    const n = Math.ceil(long * RATE), out = [new Float32Array(n), new Float32Array(n)], air = breeze(977 * seed + 5);
    for (const [k, [what, dB, pan, hz]] of scape.around.entries()) {
        let x; if (what === 'cricket') { const a = voices.cricket(RATE, 15 + k, { hz, chirps: 1.9 + 0.2 * k }); x = Float64Array.from({ length: n }, (_, i) => a[i % a.length]); }
        else x = goes(RATE, FOUND[what], { long, hard: MOVED.includes(what) ? (wind ? (t) => (Math.max(1.2, wind(t)) / 5) ** 2 : air)   /* (nowhere is without a sound: a breath of it is always somewhere) */ : () => 1 }, 31 * seed + k);
        // (As loud as it is told at a breeze of 5 m/s. A wind of the act's own is louder or softer than that by what it is.)
        let s = 0; for (const v of x) s += v * v; let as = Math.sqrt(s / n) || 1; if (wind && MOVED.includes(what)) { let m = 0; const M = Math.ceil(long * 10); for (let i = 0; i < M; i++) m += (Math.max(1.2, wind(i / 10)) / 5) ** 4 / M; as /= Math.sqrt(m) || 1; }
        // (It comes from all about: a little later to one ear.)
        const g = 10 ** ((dB - FULL) / 20) / as, q = (pan + 1) * Math.PI / 4, gl = g * Math.SQRT2 * Math.cos(q), gr = g * Math.SQRT2 * Math.sin(q), late = Math.round((0.011 + 0.004 * k) * RATE); for (let i = 0; i < n; i++) { out[0][i] += gl * x[i]; out[1][i] += gr * x[i < late ? n - late + i : i - late]; }
    }
    // (A sheet of ice is never still: it cracks as it warms and cools, somewhere, now and then. cracks: { apart: s, thick: m, dB }.)
    if (scape.cracks) { const { apart, thick, dB } = scape.cracks, r = random(613 * seed + 11); for (let t = -apart * Math.log(1 - r()), i = 0; t < long; t += -apart * Math.log(1 - r()), i++) { const far = 30 * 12 ** r(), x = sheet(RATE, { far, thick }, i + 100 * seed), g = 10 ** ((dB - FULL) / 20) * Math.sqrt(60 / far) * (0.4 + 0.6 * r()), q = Math.PI / 2 * r(), from = Math.round(t * RATE); for (let j = 0; j < x.length && from + j < n; j++) { out[0][from + j] += g * Math.SQRT2 * Math.cos(q) * x[j]; out[1][from + j] += g * Math.SQRT2 * Math.sin(q) * x[j]; } } }
    if (!wind) KEPT.set(key, out); return out;
}

/** What is so far off (m) has lost its top on the way: up to what Hz it is still whole. */
export const clear = (m) => Math.min(20000, 4500 * Math.sqrt(100 / Math.max(3, m)));
/** Eight ways about the place, each longer than the last, that run into one another: no two pitches come back alike, and the high ones go first. */
export function given(left, right, { gone, about, far = [] }) {
    const n = left.length, dry = new Float32Array(n); for (let i = 0; i < n; i++) dry[i] = 0.5 * (left[i] + right[i]);
    if (about > 0) {
        const L = [0.0113, 0.0149, 0.0191, 0.0237, 0.0293, 0.0349, 0.0411, 0.0467].map((s) => Math.round(s * RATE * Math.min(1.6, 0.6 + gone))), D = L.map((l) => new Float32Array(l)), at = L.map(() => 0), G = L.map((l) => 10 ** (-3 * l / RATE / gone)), low = new Float64Array(8), k = 1 - Math.exp(-TAU * 5200 / RATE), v = new Float64Array(8), g = about * 0.55;
        for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < 8; j++) { const x = D[j][at[j]]; low[j] += k * (x - low[j]); v[j] = low[j] * G[j]; s += v[j]; } const x = dry[i]; left[i] += g * (v[0] - v[2] + v[4] - v[6]); right[i] += g * (v[1] - v[3] + v[5] - v[7]); s *= 0.25; for (let j = 0; j < 8; j++) { D[j][at[j]] = v[j] - s + x; if (++at[j] === L[j]) at[j] = 0; } }
    }
    for (const [i, [s, much]] of far.entries()) { const late = Math.round(s * RATE), k = 1 - Math.exp(-TAU * clear(340 * s / 2) / RATE / 2), side = i % 2 ? 0.75 : 0.3; let a = 0, b = 0; for (let j = late; j < n; j++) { a += k * (dry[j - late] - a); b += k * (a - b); left[j] += much * 2 * side * b; right[j] += much * 2 * (1 - side) * b; } }
}
