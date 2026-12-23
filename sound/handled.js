// How loud is what is not found from recordings: a bill in the soil, something pulled out of it, feathers shaken, paper bent, rain. What each is like is matter.js's or goes.js's; how loud it is follows
// from what does it, how heavy and how fast, and from nothing that is written with it. The shares and the weights are estimates.
//   handled(e, who, m) -> a sound that is told of (kit.js's) as loud as it is, or as it was if it is none of these    m: what its creature weighs, kg
//   struckBy(on, how, more) -> a touch, told by hand: how: { mass: kg, speed: m/s, soft: s, wide: m }     creased(bends, time, area) -> a sheet of paper bent: bends: [[t, how far (rad), over (s)]...]
//   raining(graph) -> rain about, as WEATHER.rain has it (places.js)     through(at, long, speed, wide) -> something flat that goes through the air
import { MATTER } from '../lib/sound/matter.js';
import { GIVES } from '../lib/sound/struck.js';
import { CLOTH_LOUD, WORN } from '../lib/sound/known.js';
import { FULL } from './scape.js';
import { HERE, LOUD, OF, airy } from './touched.js';
import { shed } from './moved.js';
const RATE = 48000, KEPT = new Map(), once = (key, f) => KEPT.get(key) ?? KEPT.set(key, f()).get(key), all = (x) => Math.sqrt(x.reduce((s, v) => s + v * v, 0)), at3 = (dB) => 10 ** ((dB - 20 * Math.log10(HERE) - FULL) / 20);
const met = (on, { mass, speed, soft = 0.012, wide = 0.02 }) => ({ matter: 'met', on, how: { mass, speed, soft, wide, weight: 9.81 * mass, stand: 0.2, gives: GIVES[on] } });
export const struckBy = (on, how, { at, pan = 0, seed = 1, of = 'something struck' }) => ({ at, pan, seed, of, metres: HERE, graph: met(on, how), gain: LOUD });

/** As what touch of the creature's each is heard: how much of it comes down, how fast, how soft and how wide that is. */
const LIKE = { stab: { of: 0.15, speed: 1.2, soft: 0.0008 }, free: { of: 0.02, speed: 1 }, flop: { of: 0.05, speed: 1.5 }, strain: { of: 0.005, speed: 0.5 }, clack: { of: 0.05, speed: 2.5, soft: 0.0005, on: 'wood' } /* (antler on antler, a head behind each) */ };
export function handled(e, who, m) {
    const g = e.graph, L = LIKE[g.matter], out = (gain) => ({ ...e, gain, of: e.of ?? who, metres: HERE });
    if (L) {
        const on = L.on ?? OF[g.ground ?? 'soil'] ?? 'dirt', mass = L.of * m, how = { mass, speed: L.speed * (g.hard ?? 1), soft: L.soft, wide: Math.max(0.002, 0.1 * mass ** (1 / 3)) }, key = JSON.stringify([g, how, on]);
        // (As much of it in all as of that touch. What goes on is as many touches, one each third of a second.)
        return out(LOUD * once(key, () => all(MATTER.met(RATE, met(on, how), 1)) * Math.sqrt(g.pulls ? Math.max(1, 3 * g.pulls.at(-1)[0]) : 1) / all(MATTER[g.matter](RATE, g, 1))));
    }
    // (Feathers, or leaves, as known.js has them at 1 rad/s for a body of 1 kg: they swing a fifth of a turn each way, and there are as many as there is skin.)
    if (g.matter === 'ruffle') return out(at3(WORN.feathers.loud + 20 * Math.log10(1.2 * (g.often ?? 13)) + 20 / 3 * Math.log10(m)) / once(JSON.stringify(g), () => { const x = MATTER.ruffle(RATE, g, 1); return all(x) / Math.sqrt(x.length); }));
    return e;
}
/** Paper is a stiff cloth: one part of it goes past another as fast as it is bent, half its length out from the crease. */
export function creased(bends, time, area, seed = 90) {
    const hz = 60, speed = new Float32Array(Math.ceil(time * hz)), half = Math.sqrt(area) / 2; for (const [t, far, over] of bends) for (let i = Math.max(0, Math.round(t * hz)); i < Math.min(speed.length, (t + over) * hz); i++) speed[i] += half * far / over * Math.PI / 2 * Math.sin(Math.PI * (i / hz - t) / over);
    return { at: 0, graph: { matter: 'cloth', speed: Array.from(speed, (v) => +Math.max(0, v).toFixed(3)), hz }, gain: 10 ** ((CLOTH_LOUD - FULL) / 20) * Math.sqrt(area), seed, of: 'its paper', metres: HERE };
}
/** Steady rain on open ground is some 50 dB, wherever one stands in it. An estimate. */
export const raining = (graph, seed = 9) => ({ at: 0, graph, gain: 10 ** ((50 - FULL) / 20) / 0.3, seed, of: 'the rain' });
export function through(at, long, speed, wide, seed = 21) {
    const hz = 60, n = Math.ceil(long * hz), thick = 0.05 * wide, p = Float32Array.from({ length: n }, (_, i) => shed(speed * Math.sin(Math.PI * (i + 0.5) / n), wide, thick)), high = Float32Array.from({ length: n }, (_, i) => Math.min(6000, Math.max(30, 0.2 * speed * Math.sin(Math.PI * (i + 0.5) / n) / thick)));
    return { ...airy({ p, hz: high }, hz, 0, seed, 'the air it goes through'), at, metres: HERE };
}
