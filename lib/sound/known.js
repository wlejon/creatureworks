// What nothing was found for in recordings, there being next to none of it: made from what is known of the thing, and never judged against a real one.
//   GROUNDS_KNOWN   grounds, told as struck.js tells them: ice
//   CLOTH           a skin or a sail that moves (goes.js's): as hard as its parts go past one another, 1 at 1 m/s
//   swept, worn     what a body that moves does to the air, and what it wears to itself (sound/moved.js)
//   sheet(sr, { far, thick }, seed) -> samples      a crack, or a blow, heard through a floating sheet of ice from `far` m off
import { FOUND } from './found.js'; import { random } from './noise.js';
const TAU = 2 * Math.PI;
/** Ice is struck as rock is, stiff and with nothing loose on it. What is drawn over it hardly rubs: a hard edge ploughs a groove a tenth of a millimetre deep, and what it breaks off is as small. */
export const GROUNDS_KNOWN = { ice: { ...FOUND.rock, drag: { grains: 220, gloud: 0.10, blades: 0, bloud: 0, rasp: 0.55, size: 0.0011, body: 0, deep: 1.35 }, holds: 0.018, loud: [FOUND.rock.loud?.[0] ?? 1, FOUND.rock.loud?.[1] ?? 1] } };
/** How hard a ground holds what is drawn over it, against how hard it is pressed: wood on stone or earth, about; and ice (holds, above), which melts under what slides on it. */
export const HOLDS = 0.5;
/** A square metre of stiff cloth whose parts go past one another at 1 m/s is some 52 dB at 3 m: between a sheet shaken out and a flag in a fair wind. An estimate. */
export const CLOTH_LOUD = 52;
/** Creases that open and shut are ticks; what goes by is air pushed, low; and the skin rubs on itself. */
export const CLOTH = { bed: { hz: 260, up: 5, down: 5.5, deep: 0.5, quick: 14, one: 0.45, loud: 0.30 }, bits: { rate: 420, hz: 2300, wide: 0.9, turns: 0.6, spread: 1.0, bunch: 0.45, loud: 0.16 }, brushes: { rate: 90, hz: 1700, wide: 0.7, long: 0.03, loud: 0.10 } };
const read = (l, hz) => (t) => { const x = t * hz, i = Math.min(l.length - 1, Math.floor(x)); return l[i] + ((l[i + 1] ?? l[i]) - l[i]) * (x - i); };
/** Air shed off what goes through it: a broad band about `pitch`, falling away on both sides. soft: how much less of it is high, dB an octave over 1 kHz: an owl's fringes, a loose coat. */
export function swept(sr, { loud, pitch, hz, soft = 0 }, seed = 1) {
    const N = Math.ceil(loud.length / hz * sr), out = new Float32Array(N), rnd = random(733 * seed + 19), P = read(loud, hz), H = read(pitch, hz), S = [[0, 0], [0, 0]], soften = soft ? 1 - Math.exp(-TAU * 1000 / sr) : 1; let y = 0, g = 0, c = [0, 0, 0], u = 0, to = 0, step = 0;
    // (Two of them, one an octave and a half over the other and less: the eddies break up into smaller ones.)
    for (let i = 0; i < N; i++) { if (i % 64 === 0) { const t = i / sr; to = P(t); step = (to - g) / 64; const f = Math.min(0.2 * sr, H(t)); c = [2 * Math.sin(Math.PI * f / sr), 2 * Math.sin(Math.PI * Math.min(0.2 * sr, 2.8 * f) / sr), Math.sqrt(sr / (12 * f))]; } g += step; const n = (2 * rnd() - 1) * c[2]; let v = 0; for (let k = 0; k < 2; k++) { const s = S[k]; s[0] += c[k] * s[1]; s[1] += c[k] * (n - s[0] - 1.25 * s[1]); v += (k ? 0.35 : 1) * s[1]; } y += soften * (v - y); u = soft ? y * Math.min(1, 6 / soft) + v * Math.max(0, 1 - soft / 6) : v; out[i] = g * u; }
    return out;
}
/**
 * What a body wears knocks and rubs as its joints turn. plates and thorns are horn: each knock is one piece bending, at 73 / r Hz for one of r metres across the half (horn a tenth as thick as that: E 4 GPa, 1300 kg/m3), and dead within a few turns, for it sits in skin.
 * feathers and fur only rub. many: knocks for each radian its joints turn; loud: dB at 1 m where its joints go at 1 rad/s. Estimates.
 */
export const WORN = { plates: { many: 60, knock: 1, rub: 0.25, loud: 46 }, thorns: { many: 9, knock: 1, rub: 0.08, loud: 34 }, feathers: { many: 0, knock: 0, rub: 1, loud: 34, hz: 2600 }, fur: { many: 0, knock: 0, rub: 1, loud: 27, hz: 1700 } };
export function worn(sr, { turns, hz, of, size = 0.03 }, seed = 1) {
    const W = WORN[of], N = Math.ceil(turns.length / hz * sr), out = new Float32Array(N), rnd = random(467 * seed + 23), T = read(turns, hz), own = 73 / (size / 2), f0 = Math.min(0.3 * sr, W.hz ?? own), STEP = 1 / 500;
    if (W.many) for (let t = 0; t < N / sr; t += STEP) { const v = T(t); for (let m = W.many * v * STEP; m > 0; m--) if (rnd() < m) { const f = Math.min(0.42 * sr, own * 2 ** (0.9 * (rnd() - 0.5))), s = 1.6 / f, a = Math.floor((t + STEP * rnd()) * sr), r = Math.exp(-1 / (s * sr)), c = 2 * r * Math.cos(TAU * f / sr); let y1 = 0, y2 = 0, x = W.knock * Math.min(1.5, Math.sqrt(v)) * 0.5 * Math.exp(0.8 * (rnd() + rnd() + rnd() - 1.5) * 2) * Math.sin(TAU * f / sr); for (let i = a, z = Math.min(N, a + Math.ceil(6 * s * sr)); i < z; i++) { const y = x + c * y1 - r * r * y2; x = 0; y2 = y1; y1 = y; out[i] += y; } } }
    { const c = 2 * Math.sin(Math.PI * Math.min(0.16 * sr, 0.8 * f0) / sr), up = Math.sqrt(sr / (12 * f0)); let p = 0, q = 0, slow = 0; const w = 1 - Math.exp(-TAU * 9 / sr); for (let i = 0; i < N; i++) { const n = 2 * rnd() - 1; slow += w * (14 * n - slow); p += c * q; q += c * (n * up - p - 1.3 * q); out[i] += W.rub * T(i / sr) * Math.max(0.1, 1 + slow) * q; } }
    return out;
}
/**
 * A sheet of ice bends as a plate does, and a plate carries what is quick faster than what is slow: so a crack far off comes high first and falls, the further the longer. The stiffness of ice and its weight say how fast (E 9 GPa, 917 kg/m3):
 * a pitch w goes at 2 sqrt(w) sqrt(B), so what comes at time t has gone `far` at far / t, and turns through far^2 / (4 B t).
 */
export function sheet(sr, { far = 60, thick = 0.25 }, seed = 1) {
    const B = Math.sqrt(9e9 * thick ** 2 / (12 * 917 * (1 - 0.33 ** 2))), at = (hz) => far / (2 * Math.sqrt(TAU * hz * B)), first = at(9000), last = Math.min(2.5, at(70)), n = Math.ceil((last - first + 0.05) * sr), out = new Float32Array(n), rnd = random(389 * seed + 3), top = 5200 * Math.min(1, Math.sqrt(60 / far)) * (0.7 + 0.6 * rnd());
    // (It comes more than once: back from the edge of its own sheet, and through the water off the bottom.)
    for (const [more, much] of [[1, 1], [1.07 + 0.1 * rnd(), 0.45], [1.32 + 0.2 * rnd(), 0.25]]) { const d = far * more, turn = TAU * rnd(); for (let i = 0; i < n; i++) { const t = first + (i + 1) / sr, hz = (d / (2 * t)) ** 2 / (TAU * B); if (hz > 0.4 * sr) continue; const loud = much * (hz / 700) ** 0.25 / (1 + (hz / top) ** 2) / (1 + (90 / hz) ** 2); out[i] += loud * Math.sin(d * d / (4 * B * t) + turn) * Math.min(1, i / 60, (n - i) / (0.04 * sr)); } }
    let p = 0; for (const v of out) p = Math.max(p, Math.abs(v)); return p ? out.map((v) => v / p) : out;
}
