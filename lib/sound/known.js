// What nothing was found for in recordings, there being next to none of it: made from what is known of the thing, and never judged against a real one.
//   GROUNDS_KNOWN   grounds, told as struck.js tells them: ice
//   CLOTH           a skin or a sail that moves (goes.js's): as hard as its parts go past one another, 1 at 1 m/s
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
