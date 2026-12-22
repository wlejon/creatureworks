// What is heard of the keen: horn on ice, by how fast it goes over it; a sail that shakes, fills and is folded; its breath; its voice, and what a frozen lake makes of both.
// Every sound is made from what its act does (motion.js): how fast, how the wind loads the sail, when a foot pushes.
import { ACTS } from "./motion.js";
import { clamp, some } from "../../sound/kit.js";
const keys = (time, every, f) => Array.from({ length: Math.ceil(time / every) + 1 }, (_, i) => [i * every, f(Math.min(time, i * every))]);
/** A crack that runs through a sheet of ice is heard high first and low after, the further off the more: a chirp that falls. */
const chirp = ({ pipe }, at, gain, long = 0.42, top = 4200, pan = 0) => ({ at, graph: pipe({ long: long + 0.5, f: Array.from({ length: 13 }, (_, i) => { const u = i / 12; return [u * long, 190 + (top - 190) * Math.exp(-5.2 * u)]; }), a: [[0, 0], [0.006, 1], [0.10 * long, 0.55], [long, 0.12], [long + 0.45, 0]], second: 0.10, air: 0.04 }), gain, pan, echo: 0.9, far: 0.25, seed: 3 });
/** The whole sheet settling: a groan under everything. */
const groan = ({ pipe }, at, gain, long = 2.4, f = 74, pan = 0) => ({ at, graph: pipe({ long, f: [[0, f * 1.25], [0.3 * long, f], [long, 0.72 * f]], a: [[0, 0], [0.12 * long, 1], [0.5 * long, 0.5], [long, 0]], second: 0.5, air: 0.05 }), gain, pan, echo: 0.5, seed: 5 });
/** Its breath: out, through two slits. */
const puff = ({ air }, at, gain, long = 0.62) => ({ at, graph: air({ long, f: [[0, 950], [0.12, 1500], [long, 620]], a: [[0, 0], [0.05, 1], [0.35 * long, 0.55], [long, 0]], q: 0.9 }), gain, seed: 2 + Math.round(at) % 7 });
/** One clap of the sail: skin that is stopped short; hard: 0..1. */
const clap = ({ air }, at, hard, pan = 0) => [{ at, graph: air({ long: 0.16, f: [[0, 1500], [0.03, 620], [0.16, 260]], a: [[0, 0], [0.004, 1], [0.04, 0.35], [0.16, 0]], q: 0.7 }), gain: 0.34 * hard, pan, seed: 1 + Math.round(at * 40) % 23 }, { at: at + 0.004, graph: air({ long: 0.09, f: [[0, 3900], [0.09, 2300]], a: [[0, 0], [0.003, 1], [0.09, 0]], q: 0.6, color: 'white' }), gain: 0.07 * hard, pan, seed: 2 + Math.round(at * 40) % 19 }];
/** Its voice: a held note that is pushed up over its break and let fall, hollow, with a second note that beats in it. */
const keen = ({ throat, pipe }, at, long, f, gain, far = 0, pan = 0) => { const F = [[0, 0.72 * f], [0.10 * long, 0.98 * f], [0.34 * long, f], [0.44 * long, 1.34 * f], [0.72 * long, 1.31 * f], [0.88 * long, 1.08 * f], [long, 0.80 * f]], A = [[0, 0], [0.08 * long, 0.7], [0.4 * long, 1], [0.75 * long, 0.8], [long, 0]], more = { pan, echo: 0.95, far }; return [
    { at, graph: throat({ long, f: F, a: A, vowel: 'u', tract: 0.95, breath: 0.45 }), gain, seed: 11, ...more }, { at: at + 0.03, graph: pipe({ long: long - 0.03, f: F.map(([t, v]) => [t * (long - 0.03) / long, 2.006 * v]), a: A.map(([t, v]) => [t * (long - 0.03) / long, v * v]), second: 0.06, air: 0.05 }), gain: 0.16 * gain, seed: 13, ...more }]; };
/** Horn on ice: a hiss that rises as it goes faster, and under it the runner itself, ringing. fast(t): m/s; hard(t): how it bites, 0..1. */
function runners({ air }, time, fast, hard) { const v = (t) => clamp(fast(t) / 15), long = time; return [
    { at: 0, graph: air({ long, f: keys(time, 0.1, (t) => 1500 + 3600 * v(t) ** 0.7), a: keys(time, 0.1, (t) => (v(t) < 0.004 ? 0 : 0.10 + 0.90 * v(t)) * smoothly(v(t) / 0.03) * (0.75 + 0.35 * Math.sin(5.1 * t + Math.sin(2.3 * t)) * 0.5 + 0.5 * hard(t))), q: 0.75 }), gain: 0.30, seed: 4 },
    { at: 0, graph: air({ long, f: keys(time, 0.1, (t) => 330 + 620 * v(t) + 24 * Math.sin(1.9 * t)), a: keys(time, 0.1, (t) => smoothly(v(t) / 0.1) * (0.25 + 0.75 * v(t))), q: 14 }), gain: 0.34, seed: 6 },
    { at: 0, graph: air({ long, f: keys(time, 0.1, () => 150), a: keys(time, 0.1, (t) => v(t) ** 1.3), q: 0.7, color: 'brown' }), gain: 0.13, seed: 8 }]; }
const smoothly = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
/** A line in the ice gone over: a tick, glassy. */
const tick = ({ struck }, at, gain, i) => ({ at, graph: struck({ freq: 2100 + 2600 * some(i), hard: 0.0012, modes: [[1, 0.030, 1], [1.62, 0.018, 0.6], [2.41, 0.010, 0.4]] }), gain, pan: some(i, 0.41) - 0.5, seed: 1 + i % 9 });

const sails = (time, kit) => {
    const S = ACTS.keen_sails, at = S.at, out = [], speed = (t) => at(t).v, bite = (t) => clamp(Math.abs(at(t).v * at(t).turn) / 9 + 2 * S.brake(t) * clamp(at(t).v));
    out.push(...runners(kit, time, speed, bite));
    for (let t = 6, i = 0; t < 30.5; i++) { const v = speed(t); t += (0.35 + 1.1 * some(i, 0.73)) * 5 / (2 + v); if (v > 0.5) out.push(tick(kit, t, 0.05 + 0.05 * some(i, 0.29), i)); }
    for (const [t] of S.strokes) { out.push({ at: t - 0.02, graph: kit.air({ long: 0.7, f: [[0, 1300], [0.35, 3600], [0.7, 5200]], a: [[0, 0], [0.05, 0.6], [0.36, 1], [0.66, 0.25], [0.7, 0]], q: 0.8 }), gain: 0.17, seed: 3 + Math.round(t) }, tick(kit, t - 0.01, 0.16, Math.round(t * 7))); }
    // The wind: what it does out there, and what it does about its ears.
    for (const [t, long, loud] of [[1.9, 3.4, 0.16], [5.5, 5, 0.14], [11.4, 6.4, 0.20], [16.8, 5.5, 0.17], [21.6, 6, 0.19], [26.5, 5, 0.12]]) out.push(kit.weather.wind(t, long, loud, 340, 1250));
    // The sail: a rustle as its spars are lifted; claps where it has no wind in it; the crack as it fills.
    for (let t = 9.7, i = 0; t < 11.0; t += 0.085 + 0.05 * some(i++)) out.push(...clap(kit, t, 0.20 + 0.25 * S.open(t), 0.2));
    out.push(...clap(kit, 11.05, 1.5), ...clap(kit, 11.11, 0.7)); for (let t = 18.9, i = 0; t < 21.0; t += 0.10 + 0.06 * some(i++)) if (at(t).near < 0.36) out.push(...clap(kit, t, 0.45 + 0.35 * some(i, 0.37), -0.1)); out.push(...clap(kit, 20.95, 1.6), ...clap(kit, 21.02, 0.7));
    for (let t = 27.3, i = 0; t < 29.8; t += 0.11 + 0.08 * some(i++)) out.push(...clap(kit, t, 0.55 * S.open(t) + 0.08, 0.1));
    // Its runner set down again; the lake, that has been driven over.
    for (const t of [17.85, 26.05]) out.push({ at: t, graph: kit.struck({ freq: 640, hard: 0.004, modes: [[1, 0.09, 1], [1.9, 0.05, 0.6], [3.1, 0.03, 0.4]] }), gain: 0.30, seed: 2 });
    out.push(chirp(kit, 12.9, 0.10, 0.36, 3600, -0.4), chirp(kit, 15.3, 0.13, 0.46, 4600, 0.5), groan(kit, 16.0, 0.16, 2.6, 70, 0.3), chirp(kit, 21.4, 0.12, 0.40, 4100, 0.6), chirp(kit, 24.4, 0.09, 0.5, 3800, -0.6), groan(kit, 31.0, 0.12, 1.9, 82, -0.4));
    for (const t of S.breaths) out.push(puff(kit, t, t > 29 ? 0.24 : 0.17)); return out.filter((e) => e.at < time);
};
const rings = (time, kit) => {
    const S = ACTS.keen_rings, out = [], round = (t) => { const q = S.at(t); return Math.hypot(q.v, 0.98 * q.turn); }, cut = (t) => smoothly((t - 6) / 0.4) * smoothly((14.2 - t) / 0.4);
    out.push(...runners(kit, time, (t) => 1.9 * round(t), (t) => 1.6 * cut(t)));
    // Cutting: by turns each runner draws and is set ahead.
    for (let t = S.shuffles[0], i = 0; t < S.shuffles[1] - 0.5; t += 0.5 / 1.45, i++) out.push({ at: t, graph: kit.air({ long: 0.42, f: [[0, 1700], [0.2, 2900 + 500 * round(t)], [0.42, 2100]], a: [[0, 0], [0.10, 1], [0.30, 0.5], [0.42, 0]], q: 1.3 }), gain: 0.06 + 0.06 * Math.min(2, round(t)), pan: i % 2 ? 0.35 : -0.35, seed: 3 + i % 11 }, tick(kit, t + 0.01, 0.09, i));
    for (const [t, g] of [[5.25, 0.20], [5.95, 0.08], [13.95, 0.07]]) out.push({ at: t, graph: kit.struck({ freq: 830, hard: 0.003, modes: [[1, 0.07, 1], [2.3, 0.03, 0.5]] }), gain: g, seed: 4 });
    for (const [t] of S.strokes) out.push({ at: t, graph: kit.air({ long: 0.55, f: [[0, 1300], [0.3, 3000], [0.55, 3800]], a: [[0, 0], [0.05, 0.6], [0.3, 1], [0.55, 0]], q: 0.8 }), gain: 0.09, seed: 5 });
    for (let t = 16.4, i = 0; t < 18.0; t += 0.12 + 0.07 * some(i++)) out.push(...clap(kit, t, 0.12 + 0.10 * S.open(t), 0)); for (let t = 26.8, i = 0; t < 28.2; t += 0.15 + 0.08 * some(i++)) out.push(...clap(kit, t, 0.12, 0));
    out.push(kit.weather.wind(16.0, 6, 0.10, 380, 1100), kit.weather.wind(23, 6, 0.08, 380, 1000));
    // It listens before it cuts, and the lake is not still; what it sings goes through the ice, and comes back from far down it; and then somebody else is heard.
    out.push(groan(kit, 4.7, 0.12, 2.2, 78, 0.5), chirp(kit, 5.55, 0.08, 0.5, 3600, 0.7)); const [[a, la], [b, lb]] = S.notes; out.push(...keen(kit, a, la, 470, 0.42), ...keen(kit, b, lb, 545, 0.52));
    out.push(chirp(kit, 20.95, 0.10, 0.55, 3200, -0.6), chirp(kit, 25.45, 0.22, 0.60, 4800, -0.5), chirp(kit, 25.80, 0.14, 0.75, 4300, 0.6), groan(kit, 25.6, 0.24, 3.0, 66, 0.2), chirp(kit, 26.35, 0.07, 0.9, 3600, 0.1), ...keen(kit, 27.55, 2.2, 610, 0.13, 0.6, -0.75));
    for (const t of S.breaths) out.push(puff(kit, t, 0.18)); return out.filter((e) => e.at < time);
};
export const SOUNDS = { keen_sails: sails, keen_rings: rings };
