// What goes on by itself: wind, trees in it, rain, fire, a stream, waves. Each is a bed of moving air or water, too fine to be told apart, and a great many small things in it that happen one by one.
//   bed      { hz (where most of it is), up, down (dB an octave it falls below that and above it), deep (how far each pitch of it swells and sinks, in log strength), quick (how often, Hz, at 1 kHz), one (how much of that all of it does together), rises (how far it goes up in pitch when it blows harder: octaves for each doubling, up to one either way: no recording it was found by went further), fine (how much more the small eddies come and go than the great ones: 0 if alike), loud }
//   bits     { rate (a second), hz, wide (octaves), turns (how many it rings: under 1 a tick, over 5 a bubble), spread (how unlike in strength, log), bunch (how many of them come in bursts, 0..1), loud }
//   more     the same again, for what has two kinds of them
//   brushes  { rate, hz, wide, long (s), loud }   thin things drawn over one another
//   swell    { deep, quick }   how far all of it comes and goes, and how often (Hz)
// goes(sr, what, { long: s, hard: (t) => how hard it goes, 1 as it was found, rates: whether more of it happens then (else it is only louder) }, seed) -> samples
import { random } from './noise.js';
const TAU = 2 * Math.PI, NONE = { rate: 0, hz: 1000, wide: 0, turns: 1, spread: 0, bunch: 0, long: 0.01, loud: 0 };
/** Noise, made once (22 s of it at 48 kHz) and read from wherever chance says: a number drawn anew for every sample was most of the work. */
const LONG = 2 ** 20; let noises = null; const noisy = () => { if (!noises) { const r = random(4099); noises = new Float64Array(LONG); for (let i = 0; i < LONG; i++) noises[i] = 2 * r() - 1; } return noises; };

export function goes(sr, W, { long = 2, hard = () => 1 } = {}, seed = 1) {
    const rnd = random(6271 * seed + 17), air = noisy(), N = Math.ceil(long * sr), out = new Float64Array(N), normal = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(TAU * rnd()), { bed, swell = { deep: 0, quick: 1 } } = W, HOP = 240, K = Math.ceil(N / HOP) + 1;
    /** Something that wanders about 0, by about 1, `hz` times a second: one value a hop. */
    const wander = (hz) => { const a = Math.exp(-TAU * hz * HOP / sr), g = Math.sqrt(1 - a * a), o = new Float64Array(K); let v = normal(), w = v; for (let i = 0; i < K; i++) { v = a * v + g * normal(); w = a * w + (1 - a) * v * 1.4 + 0; o[i] = 0.5 * v + 0.7 * w; } return o; };
    const all = wander(swell.quick), force = Float64Array.from(all, (v, i) => hard(i * HOP / sr) * Math.exp(swell.deep * v - swell.deep ** 2 / 2)), top = force.reduce((m, v) => Math.max(m, v), 1e-9);
    if (bed?.loud) {
        const shape = (off) => off < 0 ? off * bed.up : -off * bed.down;
        const B = 10, lo = 60, hi = Math.min(15000, 0.42 * sr), step = (hi / lo) ** (1 / (B - 1)), whole = wander(bed.quick); for (let b = 0; b < B; b++) {
            const hz = lo * step ** b, off = Math.log2(hz / bed.hz), level = bed.loud * 10 ** ((off < 0 ? off * bed.up : -off * bed.down) / 20) * Math.sqrt(hz / 1000); if (level < 1e-5 * bed.loud) continue; const own = wander(bed.quick * (hz / 1000) ** 0.4), w = TAU * hz / sr, al = Math.sin(w) * (step - 1) / Math.sqrt(step) / 2, c = 2 * Math.cos(w), a0 = 1 + al, p = al / a0, c1 = c / a0, q = (1 - al) / a0; let j = Math.floor(rnd() * LONG), x1 = 0, x2 = 0, y1 = 0, y2 = 0;
            const g = level * 1.6 / Math.sqrt(hz * (step - 1) / sr * 2), rises = bed.rises ?? 0, deep = Math.min(1.8, bed.deep * Math.max(0.2, hz / 1000) ** (bed.fine ?? 0)), at =(i) => g * (rises ? 10 ** ((shape(Math.log2(hz / bed.hz) - rises * Math.max(-1, Math.min(1, Math.log2(force[i] + 1e-6)))) - shape(Math.log2(hz / bed.hz))) / 20) : 1) * force[i] * Math.exp(deep * (Math.sqrt(bed.one) * whole[i] + Math.sqrt(1 - bed.one) * own[i]) - deep ** 2 / 2); let now = at(0); for (let k = 0; k + 1 < K; k++) { const next = at(k + 1), d = (next - now) / HOP; for (let i = k * HOP, stop = Math.min(N, i + HOP); i < stop; i++) { const x = air[j = (j + 1) & (LONG - 1)], y = p * (x - x2) + c1 * y1 - q * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; now += d; out[i] += now * y; } now = next; }
        }
    }
    const ring = (at, hz, s, loud) => { if (hz > 0.45 * sr) return; const a = Math.max(0, Math.floor(at * sr)), r = Math.exp(-1 / (s * sr)), c = 2 * r * Math.cos(TAU * hz / sr), r2 = r * r, stop = Math.min(N, a + Math.ceil(6 * s * sr)); let y1 = 0, y2 = 0, x = loud * Math.sin(TAU * hz / sr); for (let i = a; i < stop; i++) { const y = x + c * y1 - r2 * y2; x = 0; y2 = y1; y1 = y; out[i] += y; } };
    // Something drawn over another is a breath of noise about one pitch. In a tree some hundred of them are heard at once: those within a quarter octave are made as one noise, as strong at each moment as all of them are together (which is what noises that have nothing to do with one another add up to).
    const FINE = 32, drawn = new Map(), rush = (at, hz, s, loud) => {
        const b = Math.round(4 * Math.log2(Math.min(hz, 0.4 * sr) / 1000)), n = Math.max(16, Math.floor(s * sr)), a = Math.floor(at * sr), g = (loud * loud * hz) / (1000 * 2 ** (b / 4)); let P = drawn.get(b); if (!P) drawn.set(b, P = new Float64Array(Math.ceil(N / FINE) + 2));
        for (let k = Math.max(0, Math.ceil(a / FINE)), stop = Math.min(P.length - 1, Math.floor((a + n) / FINE)); k <= stop; k++) P[k] += g * Math.sin(Math.PI * (k * FINE - a) / n) ** 4;
    };
    const breathe = () => { for (const [b, P] of drawn) {
        const w = TAU * Math.min(1000 * 2 ** (b / 4), 0.4 * sr) / sr, al = Math.sin(w) / 1.6, a0 = 1 + al, p = al / a0, c = 2 * Math.cos(w) / a0, q = (1 - al) / a0; let j = Math.floor(rnd() * LONG), x1 = 0, x2 = 0, y1 = 0, y2 = 0, now = Math.sqrt(P[0]);
        for (let k = 0; k * FINE < N; k++) { const next = Math.sqrt(P[k + 1]), d = (next - now) / FINE; if (now > 0 || next > 0) for (let i = k * FINE, stop = Math.min(N, i + FINE); i < stop; i++) { const x = air[j = (j + 1) & (LONG - 1)], y = p * (x - x2) + c * y1 - q * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; now += d; out[i] += now * y; } now = next; }
    } };
    // When each happens: more of them the harder it goes, some in bursts.
    const when = (rate, bunch, f) => { const n = rate * long * top; for (let k = Math.floor(n * (1 - bunch) + rnd()); k > 0; k--) { const t = long * rnd(), h = force[Math.floor(t * sr / HOP)]; if (rnd() * top < h) f(t, 1); } for (let k = Math.floor(n * bunch / 12 + rnd()); k > 0; k--) { const t = long * rnd(); if (rnd() * top < force[Math.floor(t * sr / HOP)]) { const m = 2 + Math.floor(-10 * Math.log(1 - rnd())), over = 0.01 + 0.12 * rnd(); for (let j = 0, u = t; j < m && u < long; j++) { f(u, Math.exp(-2 * j / m)); u -= over / m * Math.log(1 - rnd()) * (1 + 2 * j / m); } } } };
    for (const b of [W.bits ?? NONE, W.more ?? NONE]) if (b.loud) when(b.rate, b.bunch ?? 0, (t, less) => { const hz = b.hz * 2 ** (b.wide * normal()); ring(t, hz, b.turns / hz, b.loud * less * Math.exp(b.spread * normal())); });
    const s = W.brushes ?? NONE; if (s.loud) when(s.rate, 0, (t) => { const l = s.long * (0.5 + rnd()); rush(t - l / 2, s.hz * 2 ** (s.wide * normal()), l, s.loud * Math.exp(0.7 * normal())); }); breathe();
    return out;
}
