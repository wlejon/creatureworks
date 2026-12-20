// What a creature sounds like by itself, from what its ribs, its mouth and its throat are told to do (the parts `breath`, `jaw`, `throat` of its score):
// air is heard as it goes in and out; with the mouth open and the breath going out, or the throat held, its folds sound. So a laugh is heard as a laugh without being told of again.
//   spoken(score, time) -> sounds (sounds.js's)
import { moved } from "../motion/act.js";
import { having } from "../lib/creatures.js";
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), soft = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
/** (feet, steps: what its feet weigh and how loud they are, if that is not to be told by its weight.) Each one's throat.f: its pitch as it rests (Hz); up: how much that rises as it cries out; tract: how small its head is (a deer's 0.8); loud; air: how much its breath is heard; none: it has no voice. */
export const THROATS = having('throat');   // (each creature's `throat`)
/**
 * Its feet as they come down on the ground that is there (matter.js's GROUNDS), from the act as it was judged: where each leg's last bone stops falling, harder the faster it fell, for as long as it stands.
 * kept: { about (the .json), all (the .bin) }. -> sounds
 */
export function trodden({ about, all }, creature, tread, ground, pan = 0, quieter = 1) {
    const T = THROATS[creature] ?? { weight: 0.2 }, out = [], { wide, steps, rate, names, time } = about; const weighs = T.feet ?? T.weight, loud = T.steps ?? 0.3 + 0.7 * T.weight; if (!weighs || !names) return out;
    const heard = (at, leg, fell, long, n) => { const hard = clamp(0.35 + fell / 2.2, 0.35, 1.5); /* (No two steps alike, or they are heard as one thing struck again.) */ out.push({ at: Math.min(time - 0.05, at), graph: tread(weighs, ground, { hard: Math.round(5 * hard) / 5, long: Math.round(12 * long) / 12 }), gain: 0.55 * (T.soft ?? 1) * hard * quieter * loud, pan: clamp(pan + (leg < 2 ? -0.08 : 0.08), -1, 1), seed: 1 + ((5 * leg + 3 * n) % 17) }); };
    // (Those that keep when each foot is down are heard by that: in the air, or on a face, a foot's height says nothing of it.)
    if (about.falls) { const N = []; for (const [at, leg, fell, long] of about.falls) heard(at, leg, 0.45 * fell /* (its fastest, just before: it is set down slower) */, long, N[leg] = (N[leg] ?? -1) + 1); return out; }
    for (let leg = 0; leg < about.legs; leg++) {
        const b = names.indexOf(`leg${leg}.3`); if (b < 0) continue; const o = 16 * b + 13, every = Math.max(1, Math.round(rate / (T.feet ? 240 : 60))), y = []; for (let s = 0; s < steps; s += every) y.push(all[wide * s + o]); const low = [...y].sort((a, b) => a - b)[Math.floor(0.05 * y.length)], dt = every / rate; let top = y[0], fell = 0, last = -1, n = 0;
        const reach = Math.max(...y) - low; if (reach < 1e-3) continue;
        for (let i = 1; i < y.length; i++) { const v = (y[i - 1] - y[i]) / dt; if (v > 0) fell = Math.max(fell, v); if (y[i] > top) top = y[i]; const t = i * dt; if (fell > 0 && v < 0.15 * fell && y[i] < low + 0.3 * (top - low) + 0.01) { if (top - low > 0.012 && t - last > (T.feet ? 0.05 : 0.09)) { const hard = clamp(0.35 + fell / 2.2, 0.35, 1.5); let up = i; while (up < y.length && y[up] < y[i] + 0.02 + 0.1 * (top - low)) up++; /* (No two steps alike, or they are heard as one thing struck again.) */ out.push({ at: Math.min(time - 0.05, t), graph: tread(weighs, ground, { hard: Math.round(5 * hard) / 5, long: Math.round(12 * (up - i) * dt) / 12 }), gain: 0.55 * (T.soft ?? 1) * hard * quieter * loud, pan: clamp(pan + (leg < 2 ? -0.08 : 0.08), -1, 1), seed: 1 + ((5 * leg + 3 * n++) % 17) }); last = t; } top = y[i]; fell = 0; } }
    }
    return out;
}
const HZ = 60;
/** The stretches of a line of numbers that are over `least`, each opened by `pad` s either side: [from, to] in s. */
const stretches = (a, least, pad) => { const out = []; let on = -1; for (let i = 0; i <= a.length; i++) { const is = i < a.length && a[i] > least; if (is && on < 0) on = i; if (!is && on >= 0) { const from = on / HZ - pad, to = i / HZ + pad; if (out.length && from < out.at(-1)[1] + 0.06) out.at(-1)[1] = to; else out.push([Math.max(0, from), to]); on = -1; } } return out; };
const line = (a, [from, to], every = 1) => { const K = []; for (let i = Math.floor(from * HZ); i <= to * HZ; i += every) K.push([i / HZ - from, a[clamp(i, 0, a.length - 1)]]); K[0][0] = 0; return K; };
export function spoken(score, time, how, pan = 0, quieter = 1) {
    // (Two heads: each has its own voice, one high, one low; `talk` is words, whatever they are: five a second, never twice the same.)
    if (score.heads) return score.heads.flatMap((h, i) => {
        const side = { creature: score.creature, parts: { ...h, breath: h.breath ?? score.parts?.breath, holds: h.holds ?? score.parts?.holds } }, K = h.talk ?? [], all = spoken(side, time, how, i ? 0.45 : -0.45, 0.8 * quieter), T = THROATS[score.creature], f0 = T.f * (i ? 1.5 : 1.02);
        for (let k = 0; k + 1 < K.length; k++) if (K[k][1] > 0.3) for (let t = K[k][0], n = 0; t < K[k + 1][0] - 0.08; n++) { const r = (0.37 + 0.618 * (n + 7 * k + 13 * i)) % 1, long = 0.11 + 0.12 * r, f = f0 * (1 + 0.5 * ((5 * r) % 1)), rest = r > 0.82 ? 0.22 : 0.035; all.push({ at: t, graph: how.throat({ long: long + 0.05, f: [[0, f], [0.4 * long, f * 1.18], [long, f * 0.82]], a: [[0, 0], [0.02, 1], [0.6 * long, 0.8], [long, 0]], f1: [[0, 340], [0.5 * long, 460 + 340 * r], [long, 360]], f2: [[0, 900 + 900 * ((3 * r) % 1)], [long, 1100]], vowel: 'a', tract: 0.75, breath: 0.35, sub: 0.2, open: 0.55 }), gain: 0.42 * quieter, pan: i ? 0.45 : -0.45, seed: 1 + n % 7 }); t += long + rest; }
        return all; });
    const { air, throat } = how, T = THROATS[score.creature]; if (!T) return []; const n = Math.floor(time * HZ), p = score.parts ?? {}, way = { from: -1, to: time + 1, quick: 1, loose: 0.8 }, [jaw, breath, held, cries] = ['jaw', 'breath', 'throat', 'holds'].map((k) => (p[k] ? moved(p[k], way) : () => 0));
    const out = new Float32Array(n), into = new Float32Array(n), sounds = new Float32Array(n), pitch = new Float32Array(n), first = new Float32Array(n); let s = 0, y = 0, g = 0;
    for (let i = 0; i < n; i++) {
        const t = i / HZ, flow = (breath(t - 0.03) - breath(t + 0.03)) / 0.06, j = Math.max(0, jaw(t)), h = Math.max(0, held(t)), lead = 1 - Math.exp(-1 / (HZ * 0.05)); s += lead * (clamp(0.42 * flow, 0, 1.3) - s); y += lead * (clamp(-0.42 * flow, 0, 1.3) - y);
        const open = soft(0.025, 0.2, j), v = p.jaw ? open * clamp(0.85 * s + 0.9 * h, 0, 1.2) : T.snorts ? 0 : 0.5 * h; g += (1 - Math.exp(-1 / (HZ * 0.035))) * (v - g);
        out[i] = s; into[i] = y; sounds[i] = g; pitch[i] = T.f * (1 + T.up * clamp(0.75 * g + 0.35 * j) + 0.1 * clamp(breath(t), -1, 1.5) + 0.02 * Math.sin(5.3 * t)); first[i] = 320 + 560 * clamp(j / 0.45);
    }
    const all = [], wide = T.hiss ?? 1500 * Math.sqrt(T.tract);
    for (const [a, hot, name] of [[out, 0.8, 1], [into, 1.25, 2]]) for (const at of stretches(a, 0.12, 0.08)) { const long = at[1] - at[0]; if (T.air) all.push({ at: at[0], graph: air({ long, f: [[0, wide * hot], [0.6 * long, wide * hot * (name === 1 ? 0.72 : 1.35)]], a: line(a, at, 3).map(([t, v]) => [t, v * v]), q: T.hiss ? 0.8 : 1.1 }), gain: T.air * quieter, pan, seed: name + Math.round(at[0] * 10) }); }
    for (const at of stretches(sounds, 0.06, 0.05)) { const long = at[1] - at[0];
        if (T.quaver) for (let i = Math.floor(at[0] * HZ); i < Math.min(n, at[1] * HZ); i++) { const u = (i / HZ - at[0]) / long, q = soft(0.1, 0.3, u), s = Math.sin(2 * Math.PI * T.quaver * (i / HZ - at[0]) * (1 - 0.15 * u)); pitch[i] *= (1 - T.falls * soft(0.15, 1, u)) * (1 + 0.09 * q * s); sounds[i] *= 1 - 0.38 * q * (0.5 - 0.5 * s); } all.push({ at: at[0], graph: throat({ long, f: line(pitch, at, 2), a: line(sounds, at, 2).map(([t, v]) => [t, Math.max(0, v - 0.04)]), f1: line(first, at, 3), vowel: T.vowel, tract: T.tract, breath: T.breath, sub: T.rough ?? 0, open: 0.6, jitter: 0.02, shimmer: 0.1 }), gain: T.loud * quieter, pan, echo: T.echo ?? 0, seed: 1 + Math.round(at[0] * 10) }); }
    return all;
}
