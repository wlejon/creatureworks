// What is heard of Beck: thin legs in a finger of water, drawn out and let in; what drips from a foot held up; its fans, opened and thrown; plumes that sweep; and its call, three soft hollow notes with its
// head laid back, that goes out over the water. Then nothing; and from a long way off, the same three.
import { FEET, LEAPS } from './motion.js';
import { some } from '../../sound/kit.js';

/** Its call: a held note, one that falls, and one that is let go up. */
const call = ({ throat, pipe }, at, gain, far = 0, pan = 0) => [[0, 0.62, 392, 392, 384], [0.80, 0.50, 466, 452, 392], [1.46, 0.95, 392, 523, 519]].flatMap(([t, long, a, b, c], i) => { const F = [[0, 0.93 * a], [0.07, a], [0.45 * long, b], [long, c]], A = [[0, 0], [0.09, 0.8], [0.5 * long, 1], [0.8 * long, 0.55], [long, 0]], more = { pan, far, echo: far ? 1 : 0.75 }; return [
    { at: at + t, graph: throat({ long, f: F, a: A, vowel: 'u', tract: 0.9, breath: 0.35 }), gain, seed: 5 + i, ...more }, { at: at + t, graph: pipe({ long, f: F, a: A, second: 0.10, air: 0.07 }), gain: 0.55 * gain, seed: 9 + i, ...more }]; });

const calls = (time, kit) => {
    const { air, bloop, swish } = kit, out = [], leapt = (t) => LEAPS.some(([, b]) => Math.abs(b - t) < 0.06);
    out.push(kit.weather.wind(0.3, 7, 0.030, 260, 620), kit.weather.wind(9.5, 8, 0.028, 240, 560), kit.weather.wind(21, 9, 0.030, 220, 520));
    let n = 0; const drip = (t, loud, side = 0) => { const k = n++, up = 620 + 1500 * some(k, 0.37); out.push({ at: t, graph: bloop(0.05 + 0.05 * some(k, 0.53), up, up * (1.5 + 0.5 * some(k, 0.71))), gain: loud * (0.35 + 0.65 * some(k, 0.29) ** 2), pan: side + 0.3 * (some(k, 0.83) - 0.5), seed: 1 + k % 23 }); };
    for (const [side, l] of [[0.1, FEET['+']], [-0.1, FEET['-']]]) for (const [i, s] of l.entries()) {
        const hard = leapt(s.from) ? 1 : 0.32, next = l[i + 1];
        if (s.from > 0) { // set down: its toes part the water, and it closes over them
            out.push({ at: s.from - 0.03, graph: swish(0.16 + 0.22 * hard, 1900 - 700 * hard, 620 - 200 * hard, 'pink', 0.6), gain: 0.10 * hard + 0.012, pan: side, seed: 2 + i }); for (let k = 0; k < 3 + 14 * hard ** 2; k++) drip(s.from + 0.02 + (0.12 + 0.45 * hard) * some(k + 3 * i, 0.61), 0.030 + 0.05 * hard, side);
            if (hard > 0.9) out.push({ at: s.from, graph: air({ long: 0.22, f: [[0, 420], [0.05, 210], [0.22, 120]], a: [[0, 0], [0.008, 1], [0.22, 0]], q: 0.7, color: 'brown' }), gain: 0.15, seed: 4 + i });
        }
        if (next) { // drawn out: a thin thread of water that breaks, and drops off its toes
            out.push({ at: s.to - 0.05, graph: swish(0.20, 700, 1700, 'pink', 0.9), gain: 0.030, pan: side, seed: 6 + i }); const up = next.from - s.to; for (let k = 0; k < 3 + 5 * up; k++) drip(s.to + 0.10 + Math.min(up, 1.6) * some(k + 5 * i, 0.47) ** 1.3 * 0.9, 0.026, side);
        }
    }
    // Its coat shaken; its fans, spread, thrown one and then the other, shut again.
    const ruffle = (t, long, gain, often = 5, hz = 1700) => out.push({ at: t, graph: { matter: 'ruffle', long, often, hz }, gain, seed: 3 + Math.round(7 * t) % 19 }), beat = (t, gain, long = 0.36) => out.push({ at: t, graph: air({ long, f: [[0, 260], [0.4 * long, 620], [long, 300]], a: [[0, 0], [0.4 * long, 1], [long, 0]], q: 0.6 }), gain, seed: 2 + Math.round(9 * t) % 13 });
    ruffle(9.42, 0.6, 0.070, 7.4, 2000); for (const [t, l, g] of [[10.3, 0.6, 0.022], [11.5, 0.5, 0.034], [13.75, 0.5, 0.034], [15.6, 0.7, 0.024], [23.95, 0.9, 0.040], [26.7, 1.1, 0.030]]) ruffle(t, l, g);
    for (const [t, g] of [[11.55, 0.06], [13.75, 0.06], [20.72, 0.07], [21.06, 0.16], [21.42, 0.08], [22.05, 0.08], [22.40, 0.20], [22.86, 0.10], [24.1, 0.09]]) beat(t, g);
    // Round and round: the train and the fans go by.
    for (const [t, g, w] of [[16.15, 0.045, 0.8], [16.75, 0.085, 0.62], [17.30, 0.070, 0.66], [18.15, 0.055, 0.7], [18.65, 0.085, 0.62], [19.15, 0.050, 0.8]]) beat(t, g, w);
    out.push({ at: 24.85, graph: { matter: 'ruffle', long: 1.7, often: 8.6, hz: 3300 }, gain: 0.016, seed: 8 });
    out.push(...call(kit, 24.95, 0.17), ...call(kit, 30.15, 0.048, 0.85, 0.35)); return out.filter((e) => e.at < time);
};
export const SOUNDS = { beck: calls };
