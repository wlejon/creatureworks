// What is heard of one that goes by its arms through the tops of trees, from what it was judged to do (judgehung.js's marks and places), so that the one cannot come apart from the other:
// a palm on bark, the bough groaning as it takes its weight, its leaves; the same bough let go, springing back; the air as it goes through the bottom of a swing.
//   swung({ about (the .json), all (the .bin) }, { air, tread }, pan) -> sounds (sounds.js's)
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), some = (i, k = 0.618) => (0.37 + k * i) % 1;
/** Green wood bent: it gives by little slips, quicker as it is bent faster; heard through the limb it is in. */
const track = (K) => ({ type: 'track', frames: K.map(([time, value]) => ({ time, value })) });
export const groan = ({ long, from, to, low = 1, hard = 1 }) => ({ nodes: {
    j: { type: 'noise', color: 'brown' }, f0: track([[0, from], [0.45 * long, to], [long, 0.7 * from]]), f: { type: 'mix', inputs: ['f0', { node: 'j', weight: 14 }] },
    a: track([[0, 0], [0.12 * long, hard], [0.5 * long, 0.55 * hard], [long, 0]]), s: { type: 'osc', wave: 'saw', freq: 'f' },
    b1: { type: 'filter', mode: 'bandpass', input: 's', cutoff: 310 * low, q: 5 }, b2: { type: 'filter', mode: 'bandpass', input: 's', cutoff: 760 * low, q: 7 }, b3: { type: 'filter', mode: 'bandpass', input: 's', cutoff: 1480 * low, q: 8 },
    m: { type: 'mix', inputs: ['b1', { node: 'b2', weight: 0.55 }, { node: 'b3', weight: 0.22 }] }, o: { type: 'mul', a: 'm', b: 'a' } }, output: 'o', duration: long + 0.05 });
export function swung({ about, all }, { air, tread }, pan = 0) {
    const { marks, wide, steps, rate, time, names } = about, out = [], goes = marks?.goes ?? [], boughs = marks?.boughs ?? [];
    const gives = (b, t) => { const d = boughs[b]?.dips ?? [], i = 3 * Math.max(0, Math.min(d.length / 3 - 1, Math.round(24 * t))); return Math.hypot(d[i] ?? 0, d[i + 1] ?? 0, d[i + 2] ?? 0); }, most = (b, t, till) => { let m = 0; for (let u = t; u < till; u += 1 / 24) m = Math.max(m, gives(b, u)); return m; };
    for (const [i, g] of goes.entries()) {
        const r = some(i), deep = clamp(most(g.b, g.on, g.on + 0.8) / 1.1), side = pan + (g.hand === 'l' ? -0.1 : 0.1);
        out.push({ at: g.on - 0.01, graph: tread(0.06, 'litter', { hard: 1.2 }), gain: 0.13 + 0.08 * deep, seed: 3 + i, pan: side });
        out.push({ at: g.on + 0.05, graph: groan({ long: 0.55 + 0.4 * r, from: 34 + 16 * r, to: 62 + 34 * some(i, 0.414), low: 0.85 + 0.4 * some(i, 0.271), hard: 0.6 + 0.4 * deep }), gain: 0.06 + 0.09 * deep, seed: 11 + i, pan: side });
        out.push({ at: g.on, graph: { matter: 'ruffle', long: 0.5 + 0.3 * r, often: 14 + 5 * r, hz: 3100 }, gain: 0.05 + 0.07 * deep, seed: 5 + i, pan: side + 0.1 });
        out.push({ at: g.off + 0.04, graph: { matter: 'ruffle', long: 0.9 + 0.4 * r, often: 9 + 4 * r, hz: 2700 }, gain: 0.045 + 0.05 * r, seed: 8 + i, pan: side - 0.25 });
    }
    // (Where its bough only gives as it hangs: a groan each time it goes down again.)
    const ends = goes.at(-1)?.on ?? 0; for (const [b, B] of boughs.entries()) { if (b !== (goes.at(-1)?.b ?? 0)) continue; let last = ends + 0.9; for (let t = last; t < time - 0.7; t += 1 / 24) { const v = (gives(b, t + 1 / 24) - gives(b, t - 1 / 24)) * 12; if (v > 0.35 && t - last > 0.6) { last = t; out.push({ at: t, graph: groan({ long: 0.4 + 0.3 * some(t, 0.7), from: 40, to: 58 + 20 * some(t), hard: 0.6 }), gain: 0.035 + 0.03 * clamp(v), seed: 21 + Math.round(t), pan }); } } }
    // Its own wind.
    const o = 16 * names.indexOf('chest') + 12, w = 16 * names.length + 4, at = (s) => [0, 1, 2].map((e) => all[wide * s + o + e] + (e === 1 ? 0 : all[wide * s + w + e] ?? 0)), V = [], each = Math.round(rate / 20); for (let s = each; s < steps - each; s += each) { const a = at(s - each), b = at(s + each); V.push([s / rate, Math.hypot(...a.map((v, e) => v - b[e])) * rate / (2 * each)]); }
    for (let i = 0; i < V.length; i++) if (V[i][1] > 5) { let j = i; while (j < V.length && V[j][1] > 5) j++; const run = V.slice(Math.max(0, i - 2), j + 2), t0 = run[0][0], long = run.at(-1)[0] - t0; if (long > 0.15) out.push({ at: t0, graph: air({ long, f: run.map(([t, v]) => [t - t0, 260 + 62 * v]), a: run.map(([t, v], k) => [t - t0, k && k < run.length - 1 ? clamp((v - 4) / 11) ** 1.6 : 0]), q: 0.7 }), gain: 0.16, seed: 2 + i, pan }); i = j; }
    return out;
}
