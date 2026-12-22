// What is heard of Brim: a cave, that gives everything back a little late: its breath, and drops into still water, near and far. Two wet feet on stone, that whisper. The drop that lands on its brow; its collar, unfolded, a
// skin drawn tight; the drop that lands in that. Then, as the light comes to each of its fingers, a note, high and soft, like a wet rim rubbed; and what the two of them say to each other: small round notes, no words.
import { FINGERS } from './body.js';
import { HIT1, HIT2, WHEN, front } from './motion.js';
import { falls } from './place.js';
import { some } from '../../sound/kit.js';

/** When the light comes to a finger, of the great one or the small one: the first time its front is past where that is rooted. */
const comes = (who, z) => { for (let t = WHEN.drinks; t < 36; t += 0.02) if (front[who](t) < z) return t + 0.12; return 99; };
/** The notes its fingers have: five to the octave, the foremost the highest. */
const NOTE = (i, of) => 392 * 2 ** ([0, 2, 4, 7, 9][i % 5] / 12 + Math.floor(i / 5)) * of;

const calls = (time, kit) => {
    const { air, bloop, pipe, struck, swish, throat } = kit, out = [], say = (t, long, F, gain, more = {}, v = {}) => { const f = F.map(([u, hz]) => [u * long, hz]), a = [[0, 0], [0.12 * long, 1], [0.55 * long, 0.8], [long, 0]]; out.push({ at: t, graph: throat({ long, f, a, vowel: 'u', tract: 0.42, breath: 0.30, ...v }), gain, echo: 0.35, seed: 3 + Math.round(10 * t) % 17, ...more }, { at: t, graph: pipe({ long, f, a, second: 0.12, air: 0.10 }), gain: 0.6 * gain, echo: 0.35, seed: 5, ...more }); };
    // The cave.
    out.push(kit.weather.wind(0, 13, 0.030, 90, 210), kit.weather.wind(11, 14, 0.026, 80, 190), kit.weather.wind(24, 13, 0.030, 90, 220));
    for (const { x, z, t, i } of falls(time)) { const k = Math.round(7 * t + 3 * i), up = 520 + 620 * some(k, 0.37), far = Math.min(0.8, 0.5 * Math.hypot(x, z)); out.push({ at: t, graph: bloop(0.07 + 0.05 * some(k, 0.53), up, up * 1.7), gain: 0.085 / (1 + 1.5 * Math.hypot(x, z)), pan: Math.max(-0.8, Math.min(0.8, 1.1 * x)), far, echo: 0.9, seed: 2 + i }, { at: t, graph: struck({ freq: 2.6 * up, modes: [[1, 0.05, 0.4], [1.7, 0.03, 0.2]] }), gain: 0.030, pan: x, far, echo: 0.7, seed: 4 + i }); }
    // As they go: a wet sole let go of the stone, wave by wave.
    for (const [from, to, g, up, pan] of [[0.1, 3.9, 0.020, 1, 0], [0.3, 4.4, 0.010, 1.9, -0.15], [8.0, 10.0, 0.016, 1, 0], [15.4, 17.2, 0.012, 1, 0], [28.1, 30.1, 0.010, 1.9, -0.15]]) for (let t = from, k = 0; t < to; t += 0.40 * (0.85 + 0.3 * some(k++))) out.push({ at: t, graph: swish(0.34, 620 * up, 1500 * up, 'pink', 1.1), gain: g * (0.6 + 0.6 * some(k, 0.41)), pan, seed: 2 + k % 7, echo: 0.2 }, { at: t + 0.10, graph: bloop(0.035, 900 * up, 1350 * up), gain: 0.35 * g, pan, seed: 3 });
    // The first drop. It takes breath, and lets it go.
    out.push({ at: WHEN.falls - 0.02, graph: bloop(0.05, 1500, 2300), gain: 0.035, echo: 0.7 }, { at: HIT1, graph: swish(0.22, 3200, 900, 'white', 0.6), gain: 0.16, echo: 0.6 }, { at: HIT1, graph: bloop(0.10, 420, 210), gain: 0.30, echo: 0.6 }, { at: HIT1 + 0.03, graph: struck({ freq: 1150, modes: [[1, 0.05, 0.5], [2.1, 0.03, 0.3]] }), gain: 0.08, echo: 0.5 }); for (let k = 0; k < 14; k++) { const up = 900 + 1700 * some(k, 0.37); out.push({ at: HIT1 + 0.12 + 0.45 * some(k, 0.61), graph: bloop(0.03, up, 1.5 * up), gain: 0.03 * some(k, 0.29), pan: some(k, 0.47) - 0.5, echo: 0.4, seed: k + 1 }); }
    say(HIT1 + 0.04, 0.17, [[0, 520], [0.4, 880], [1, 620]], 0.10); out.push({ at: 14.62, graph: { matter: 'ruffle', long: 0.75, often: 7.1, hz: 1300 }, gain: 0.05, seed: 6, echo: 0.3 });
    // What is said before: it asks the small one, and has hardly an answer; and after: it hums what it has, asks again; is answered; and both.
    say(6.25, 0.55, [[0, 262], [0.4, 311], [1, 294]], 0.075); say(7.12, 0.40, [[0, 560], [0.3, 540], [1, 415]], 0.030, { pan: -0.15 }); say(13.95, 0.30, [[0, 294], [1, 370]], 0.045);
    say(27.75, 0.60, [[0, 262], [0.5, 330], [1, 392]], 0.080); say(28.75, 0.34, [[0, 494], [1, 622]], 0.034, { pan: -0.15 }); say(31.75, 0.62, [[0, 494], [0.35, 659], [0.6, 784], [1, 988]], 0.075, { pan: -0.15 }); say(32.55, 0.28, [[0, 880], [1, 1047]], 0.05, { pan: -0.15 });
    say(34.1, 1.5, [[0, 294], [0.15, 330], [0.55, 392], [1, 392]], 0.075); say(34.5, 1.4, [[0, 587], [0.2, 659], [0.6, 784], [1, 784]], 0.048, { pan: -0.15 });
    // Its collar: laid open, a skin drawn tight; it trembles; the drop on it, as on a small drum; how it rolls; and shut.
    out.push({ at: 17.35, graph: { matter: 'ruffle', long: 1.5, often: 9, hz: 1500 }, gain: 0.034, seed: 4, echo: 0.3 }, { at: 17.4, graph: swish(1.6, 300, 1100, 'pink', 0.8), gain: 0.045, echo: 0.3 }, { at: 19.5, graph: { matter: 'ruffle', long: 1.9, often: 11, hz: 2400 }, gain: 0.008, seed: 5 });
    out.push({ at: WHEN.falls2 - 0.02, graph: bloop(0.05, 1500, 2300), gain: 0.035, echo: 0.7 }, { at: HIT2, graph: pipe({ long: 0.42, f: [[0, 210], [0.05, 150], [0.42, 122]], a: [[0, 0], [0.004, 1], [0.42, 0]], second: 0.3 }), gain: 0.26, echo: 0.6 }, { at: HIT2, graph: bloop(0.12, 640, 1100), gain: 0.12, echo: 0.7 }, { at: HIT2, graph: swish(0.10, 2600, 1200, 'white', 0.7), gain: 0.05, echo: 0.4 }, { at: WHEN.rolls, graph: pipe({ long: 1.1, f: [[0, 330], [0.6, 392], [1.1, 620]], a: [[0, 0], [0.3, 0.5], [0.9, 1], [1.1, 0]], second: 0.25, air: 0.35 }), gain: 0.022, echo: 0.6 });
    out.push({ at: WHEN.shuts + 0.05, graph: swish(0.70, 1200, 300, 'pink', 0.8), gain: 0.07, echo: 0.3 }, { at: WHEN.shuts + 0.1, graph: { matter: 'ruffle', long: 0.7, often: 12, hz: 1200 }, gain: 0.03, seed: 7 }, { at: WHEN.drinks - 0.05, graph: bloop(0.16, 260, 480), gain: 0.16, echo: 0.4 }, { at: WHEN.drinks + 0.16, graph: bloop(0.12, 210, 330), gain: 0.10, echo: 0.4 }, { at: 25.6, graph: swish(1.0, 400, 1000, 'pink', 0.8), gain: 0.030, echo: 0.3 });
    // The light comes to its fingers, one by one; and under them it hums.
    const sing = (who, of, gain, pan) => [...FINGERS].sort((a, b) => b.z - a.z).forEach((f, i) => { const hz = NOTE(14 - Math.floor(i / 2), of) * (i % 2 ? 1 : 1.003); out.push({ at: comes(who, f.z), graph: pipe({ long: 2.6, f: [[0, hz], [2.6, hz]], a: [[0, 0], [0.09, 1], [0.7, 0.45], [2.6, 0]], second: 0.10, air: 0.05 }), gain: gain * (0.6 + 0.6 * f.own), pan: pan + 0.35 * f.side, echo: 0.8, seed: 3 + i }); });
    sing('great', 1, 0.022, 0); sing('small', 2, 0.011, -0.2);
    const hum = (t, long, hz, gain) => out.push({ at: t, graph: pipe({ long, f: [[0, 0.98 * hz], [0.3 * long, hz], [long, hz]], a: [[0, 0], [0.35 * long, 1], [0.7 * long, 0.8], [long, 0]], second: 0.35, air: 0.03 }), gain, echo: 0.5, seed: 2 }); hum(24.6, 5.0, 98, 0.060); hum(24.9, 4.6, 147, 0.040); hum(31.6, 5.4, 98, 0.045); hum(31.8, 5.2, 196, 0.026);
    // What it gives.
    out.push({ at: WHEN.gives - 0.25, graph: bloop(0.10, 520, 820), gain: 0.05, echo: 0.6 }, { at: WHEN.small - 0.1, graph: bloop(0.11, 620, 1150), gain: 0.10, echo: 0.6, pan: -0.15 }, { at: WHEN.small + 0.14, graph: bloop(0.07, 480, 700), gain: 0.05, echo: 0.5, pan: -0.15 }, { at: 32.0, graph: swish(0.30, 700, 2000, 'pink', 0.9), gain: 0.035, pan: -0.15, echo: 0.3 });
    // (Its mouth takes in the drop; and what it swallows goes down.)
    out.push({ at: WHEN.sips - 0.04, graph: swish(0.30, 500, 2100, 'pink', 1.3), gain: 0.10, echo: 0.3 }, { at: WHEN.sips + 0.20, graph: bloop(0.13, 300, 720), gain: 0.16, echo: 0.4 }, { at: 23.66, graph: bloop(0.17, 330, 170), gain: 0.14, echo: 0.3 }, { at: WHEN.small + 0.30, graph: bloop(0.12, 560, 330), gain: 0.07, echo: 0.3, pan: -0.15 });
    // (The cave is small and near: all of it is brought up, and most what is quiet before the first drop.)
    return out.filter((e) => e.at < time).map((e) => ({ ...e, gain: e.gain * (e.at < 11 ? 2.9 : e.at < 20 ? 2.1 : 1.75) }));
};
export const SOUNDS = { brim: calls };
