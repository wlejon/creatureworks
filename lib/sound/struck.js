// A thing meets a ground: what is heard follows from what the ground is and what struck it. A ground is told by a few numbers, the same whatever strikes it and wherever it lies:
//   firm     how long the two are in touch (s) at 1 m/s: soft ground holds what strikes it, and a long touch has nothing high in it
//   click    how loud the touch itself is: both are stopped or thrown back in that time, and the air with them, once: all there is of a hard one but what rings
//   thud    [Hz up to which the bed under it gives sound, s it takes to die away, how loud]
//   grains   { n, hz, wide, turns, over, loud }   bits knocked together or broken: how many, about what pitch, over how many octaves, how many turns each rings, for how long they go on (s), how loud
//   blades   { n, hz, wide, long, over, loud }    thin things drawn over one another: as grains, each `long` s of rushing
//   body     how much of the striker's own ringing the ground lets out
// struck(sr, ground, { rings: [[Hz, s, how loud]...], speed: m/s, long: s }, seed) -> samples, in one measure for all grounds
import { random } from './noise.js';
const TAU = 2 * Math.PI;
/** A hickory drumstick, 40 cm by 14 mm, held: how a free bar of its stiffness and weight bends. */
export const STICK = (() => { const c = Math.sqrt(14e9 / 750), L = 0.4, d = 0.014; return [4.73, 7.853, 10.996, 14.137, 17.279].map((b, i) => [b * b / (TAU * L * L) * c * d / 4, 0.035 / (1 + 0.5 * i), 1 / (1 + 0.4 * i)]); })();
/** Grounds as judge/fitstruck.js found them from hits on the real ones: each is named right as often as real hits are, by days of recording it was not fitted to. */
export const STRUCK = {
    leaf: { firm: 0.00305, thud: [518, 0.00585, 0.12], grains: { n: 54, hz: 3750, wide: 0.708, turns: 0.773, over: 0.168, loud: 0.315 }, blades: { n: 49.2, hz: 1970, wide: 0.208, long: 0.0153, over: 0.00361, loud: 0.712 }, body: 0.178, click: 0.0548 },
    dirt: { firm: 0.000225, thud: [207, 0.0176, 0.205], grains: { n: 142, hz: 4190, wide: 0.34, turns: 0.745, over: 0.173, loud: 0.0399 }, blades: { n: 4.76, hz: 4300, wide: 0.23, long: 0.00498, over: 0.00503, loud: 0.0325 }, body: 0.0119, click: 1.21 },
    grass: { firm: 0.0033, thud: [2610, 0.00305, 1.71], grains: { n: 85.9, hz: 3240, wide: 0.253, turns: 1.04, over: 0.00358, loud: 0.2 }, blades: { n: 12.3, hz: 1770, wide: 0.868, long: 0.014, over: 0.0566, loud: 0.00656 }, body: 0.0315, click: 0.0302 },
};
/** A touch lasting `t` s pushes less and less at pitches over 1/t: a half sine's spectrum, its lobes smoothed over. */
const pushes = (hz, t) => 1 / (1 + (2 * hz * t) ** 2);

export function struck(sr, G, { rings = STICK, speed = 1, long = 0.5 } = {}, seed = 1) {
    const rnd = random(7919 * seed + 31), out = new Float64Array(Math.ceil(long * sr)), N = out.length, normal = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(TAU * rnd()), touch = G.firm * Math.max(0.05, speed) ** -0.2, start = 0.006;   // (Hertz: a faster blow is a shorter one, by the fifth root)
    const ring = (at, hz, s, loud) => { if (hz > 0.45 * sr) return; const a = Math.max(0, Math.floor(at * sr)), r = Math.exp(-1 / (s * sr)), c = 2 * r * Math.cos(TAU * hz / sr), stop = Math.min(N, a + Math.ceil(7 * s * sr)); let y1 = 0, y2 = 0, x = loud * Math.sin(TAU * hz / sr); for (let i = a; i < stop; i++) { const y = x + c * y1 - r * r * y2; x = 0; y2 = y1; y1 = y; out[i] += y; } };
    const rush = (at, hz, s, loud) => { const w = TAU * Math.min(hz, 0.4 * sr) / sr, al = Math.sin(w) / 1.6, c = 2 * Math.cos(w), a0 = 1 + al, a = Math.floor(at * sr), n = Math.max(16, Math.floor(s * sr)); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < n && a + i < N; i++) { const x = 2 * rnd() - 1, y = (al * (x - x2) + c * y1 - (1 - al) * y2) / a0; x2 = x1; x1 = x; y2 = y1; y1 = y; if (a + i >= 0) out[a + i] += loud * y * Math.sin(Math.PI * (i + 0.5) / n) ** 2; } };
    const times = (n) => { const m = n * (0.75 + 0.5 * rnd()); return Math.floor(m) + (rnd() < m % 1 ? 1 : 0); }, louder = () => Math.exp(0.9 * normal());   // (their strength spreads as sizes do)
    // The bed: pushed, it moves as slowly as it is touched.
    { const [hz, s, loud] = G.thud, k = 1 - Math.exp(-TAU * hz / sr), low = 1 - Math.exp(-TAU * 40 / sr); let a = 0, b = 0, d = 0; for (let i = 0, from = Math.floor(start * sr); from + i < N && i < 7 * (s + touch) * sr; i++) { const t = i / sr; a += k * (2 * rnd() - 1 - a); b += k * (a - b); d += low * (b - d); out[from + i] += 3 * loud * (b - d) * Math.sqrt(sr / (hz * 8)) * (t < touch ? Math.sin(0.5 * Math.PI * t / touch) : Math.exp(-(t - touch) / s)); } }
    // The touch: the air is pushed as the push changes, one way and then the other.
    { const n = Math.max(4, touch * sr), a = Math.floor(start * sr); for (let i = 0; i < n && a + i < N; i++) out[a + i] += 4 * G.click * Math.sin(TAU * (i + 0.5) / n) * Math.sin(Math.PI * (i + 0.5) / n); }
    // Each part of what strikes it that can ring.
    for (const [hz, s, loud] of rings) ring(start, hz * (1 + 0.01 * normal()), s, G.body * loud * pushes(hz, touch) * 2);
    const g = G.grains, b = G.blades, more = Math.sqrt(speed);
    for (let k = times(g.n * more); k > 0; k--) { const hz = g.hz * 2 ** (g.wide * normal()); ring(start - g.over * Math.log(1 - rnd()), hz, g.turns / hz, g.loud * louder()); }
    for (let k = times(b.n * more); k > 0; k--) { const hz = b.hz * 2 ** (b.wide * normal()), s = b.long * (0.5 + rnd()); rush(start - 0.3 * s - b.over * Math.log(1 - rnd()), hz, s, b.loud * louder()); }
    return out;
}
