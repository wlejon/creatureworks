// What is heard of those that are no body with bones: a heap of stones, a cloth, a fire, a flock; each read off how it goes, as it was worked out and kept (viewer/gone/<act>).
//   stony(act, ground, size) -> each knock of stone on stone, or on the ground        clothed(act) -> a cloth going past itself, and the air it goes through
//   burning(tall, time) -> a fire as tall (m) as it is, over time                    flocking(act, size, long) -> the wings of all of a flock at once
import { HOME } from '../tools/home.js';
import { kept } from '../bodies/kept.js';
import { STONES } from '../motion/cairn.js';
import { CLOTH_LOUD } from '../lib/sound/known.js';
import { GIVES } from '../lib/sound/struck.js';
import { FULL } from './scape.js';
import { shed } from './moved.js';
import { HERE, LOUD, OF, SOFT, airy, cloths } from './touched.js';
const fs = require('fs'), GONE = `${HOME}/viewer/gone`, STONE = 2600;
const read = (act) => { const raw = fs.readFileSync(`${GONE}/${act}.bin`); return { about: JSON.parse(fs.readFileSync(`${GONE}/${act}.json`, 'utf8')), raw: raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength) }; }, there = (act) => fs.existsSync(`${GONE}/${act}.json`) && fs.existsSync(`${GONE}/${act}.bin`);
const files = (act) => [`viewer/gone/${act}.json`, 'sound/things.js', 'sound/moved.js'], made = (act) => { const s = fs.statSync(`${GONE}/${act}.bin`); return `${s.size} ${s.mtimeMs}`; };

/** size: how large its stones are against how they are made; pace: how much faster it goes than it was worked out. How fast each comes is what it was doing just before. */
export function stony(act, ground, size = 1, pace = 1) {
    if (!there(act)) return []; const { about: { n, rate, steps, hits }, raw } = read(act), P = new Float32Array(raw, 0, 7 * n * steps), on = OF[ground] ?? 'dirt';
    return hits.filter((h) => h.t > 0.05).map((h, i) => {
        // (An egg of a stone, half of the box it is made in; it lands on one edge of it.)
        const half = STONES[h.who].half.map((v) => size * v), mass = STONE * 4 / 3 * Math.PI * half[0] * half[1] * half[2], s = Math.min(steps - 1, Math.round(h.t * rate)), at = (k, e) => P[7 * (n * Math.max(0, k) + h.who) + e]; let speed = 0.05;
        for (let k = s - 4; k <= s; k++) speed = Math.max(speed, size * pace * rate * Math.hypot(at(k, 0) - at(k - 1, 0), at(k, 1) - at(k - 1, 1), at(k, 2) - at(k - 1, 2)));
        const what = h.falls ? on : 'rock'; return { at: h.t / pace, graph: { matter: 'met', on: what, how: { mass, speed: Math.min(speed, 6), soft: SOFT.rock, wide: 0.5 * Math.min(...half), weight: 9.81 * mass, stand: 0.3, gives: GIVES[what] } }, gain: LOUD, pan: Math.max(-1, Math.min(1, 0.4 * h.at[0])), seed: 1 + i, of: STONES[h.who].name, metres: HERE };
    });
}
/** viewer/gone's cloth: M threads of R places, then its rags, N places in all a moment, in 1/8000 m. */
export function clothed(act) {
    if (!there(act)) return []; const { hz, speed, big, air } = kept(`cloth_${act}`, files(act), () => {
        const { about: { N, M, R, steps, rate }, raw } = read(act), P = new Int16Array(raw, 0, 3 * N * steps), film = new Float32Array(3 * M * R * steps); for (let s = 0; s < steps; s++) for (let i = 0; i < 3 * M * R; i++) film[3 * M * R * s + i] = P[3 * N * s + i] / 8000;
        const c = cloths({ veils: [{ name: 'cloak', R: M, K: R, film }] }, rate)[0], air = { p: new Float32Array(steps), hz: new Float32Array(steps).fill(100) };
        // (And as it goes: in some hundreds of patches, each as thick as a fold of it.)
        const PATCH = 12, D = 0.05, L = c.big / Math.sqrt((M / PATCH) * (R / PATCH)); for (let s = 1; s < steps; s++) { let e = 0, h = 0; for (let m = 6; m < M; m += PATCH) for (let r = 6; r < R; r += PATCH) { const o = 3 * (m * R + r), U = rate * Math.hypot(film[3 * M * R * s + o] - film[3 * M * R * (s - 1) + o], film[3 * M * R * s + o + 1] - film[3 * M * R * (s - 1) + o + 1], film[3 * M * R * s + o + 2] - film[3 * M * R * (s - 1) + o + 2]); if (U < 0.3) continue; const q = shed(U, L, D) ** 2; e += q; h += q * Math.log(0.2 * U / D); } air.p[s] = Math.sqrt(e); if (e > 0) air.hz[s] = Math.min(6000, Math.max(30, Math.exp(h / e))); }
        return { hz: rate, speed: c.speed, big: c.big, air };
    }, made(act));
    return [{ at: 0, graph: { matter: 'cloth', speed: Array.from(speed, (v) => +v.toFixed(3)), hz }, gain: 10 ** ((CLOTH_LOUD - FULL) / 20) * big, seed: 90, of: 'its cloth', metres: HERE }, { ...airy(air, hz, 0, 91, 'air about its cloth'), metres: HERE }];
}
/**
 * A fire so tall burns with Q kW: tall = 0.235 Q^0.4 (Heskestad, for one no wider than a few logs). Of that a hundred-millionth is heard: an open fire that nothing blows is some 1e-8, a jet a hundred times as much. An estimate.
 * tall: [[s, m]...]
 */
export function burning(tall, time) {
    const Q = (h) => (Math.max(0, h) / 0.235) ** 2.5, dB = (h) => 10 * Math.log10(Math.max(1e-16, 1e3 * Q(h) * 1e-8) / 1e-12) - 8 - 20 * Math.log10(HERE), top = Math.max(...tall.map(([, h]) => h)), most = 10 ** ((dB(top) - FULL) / 20);
    return [{ at: 0, graph: { matter: 'goes', of: 'fire', long: +time.toFixed(2), keys: tall.map(([t, h]) => [t, +(10 ** ((dB(h) - dB(top)) / 20)).toFixed(4)]) }, gain: most / 0.3, seed: 5, of: 'its fire', metres: HERE }];
}
/** A wind as an act's score has it ([[when, x, z (m/s), over (s)]...]), as the world wants it: t -> m/s. */
export const blowing = (K) => (t) => { let x = 0, z = 0; for (const [at, a, b, over = 0.5] of K ?? []) { if (t <= at) break; const u = Math.min(1, (t - at) / over), w = u * u * (3 - 2 * u); x += (a - x) * w; z += (b - z) * w; } return Math.hypot(x, z); };
/** The wings of every one of them, each a bird's (long: half its span, m), added up as noise is, from as far off as one that looks at it stands (size: how wide it is seen, m). viewer/gone's flock: x, y, z, fright, in 1/256 m. */
export function flocking(act, size, long = 0.19) {
    if (!there(act)) return []; const { p, hz } = kept(`wings_${act}`, files(act), () => {
        const { about: { N, steps, rate }, raw } = read(act), F = new Int16Array(raw, 0, 4 * N * steps), p = new Float32Array(steps), high = new Float32Array(steps).fill(100), D = 0.06 * long;
        // (Its wings beat 9 times a second through some 1.6 rad each way: 0.7 of the way out they go at so much besides.)
        const beats = 0.7 * long * 2 * 9 * 1.6; for (let s = 1; s < steps; s++) { let e = 0, h = 0; for (let i = 0; i < N; i += 4) { const o = 4 * (N * s + i), w = 4 * (N * (s - 1) + i), go = rate / 256 * Math.hypot(F[o] - F[w], F[o + 1] - F[w + 1], F[o + 2] - F[w + 2]); if (go < 1 || go > 60) continue; const U = Math.hypot(go, beats), q = 8 * shed(U, long, D) ** 2; e += q; h += q * Math.log(0.2 * U / D); } p[s] = Math.sqrt(e); if (e > 0) high[s] = Math.min(6000, Math.max(30, Math.exp(h / e))); }
        return { p, hz: high };
    }, made(act));
    return [{ ...airy({ p, hz }, JSON.parse(fs.readFileSync(`${GONE}/${act}.json`, 'utf8')).rate, 0, 78, 'the wings of them all'), metres: size }];
}
