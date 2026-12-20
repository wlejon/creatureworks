// What is heard of those that have no ribs or jaws to tell it by: small ones' peeps, a flock's rush, bees, a drop, a fire, paper, a robin; and of any that fly or breathe fire.
// Each takes the act as it is written and makes sounds at the times that has things happen, so a changed act changes its sound.
import { PIPS } from "../acts/pipacts.js";
import { crowded, SAYS, WIDE } from "../motion/pips.js";
import { HIVES } from "../motion/hive.js";
import { FLOCKS } from "../motion/flock.js";
import { OOZES } from "../acts/oozes.js";
import { FLAMES } from "../acts/flames.js";
import { PAPERS } from "../acts/papers.js";
import { HELD, SAID, SPEC, TUGS } from "../motion/forage.js";
import { perching } from "./perched.js";
import { CAIRNS } from "../acts/cairns.js";
import { WRAITHS } from "../acts/wraiths.js";
import { WIRES } from "../motion/wire.js";
import { STRUTS } from "../motion/strut.js";
import { COURT } from "../motion/court.js";
/** [t, value] points in straight lines, each after the last. */
const track0 = (K) => { const frames = []; for (const [time, value] of K) { const last = frames.at(-1); if (last && time <= last.time) { if (time > last.time - 1e-6) last.value = value; continue; } frames.push({ time, value }); } return { type: 'track', frames }; };
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), some = (i, k = 0.618) => (0.37 + k * i) % 1;
const fs = require('fs');
export function tellings({ home, ground = 'earth', air, pipe, struck, tread, throat, raining }) {
    /** A bubble's note: it bends up as it closes. */
    const bloop = (long, from, to) => ({ ...pipe({ long, f: [[0, from], [0.02, to, 0.75 * long]], a: [[0, 0], [0.002, 1, 0.012], [0.2 * long, 0, 0.75 * long]], second: 0.08 }) });
    const swish = (long, from, to, color = 'pink', q = 0.7) => air({ long, f: [[0, from], [0.01, to, 0.8 * long]], a: [[0, 0], [0.01, 1, 0.3 * long], [0.35 * long, 0, 0.6 * long]], color, q });
    const out = {}, perched = perching({ ground, tread });
    // (The small ones: a peep whenever a bill is opened for it, each in its own voice; a pat where they land.)
    // (Working a crowd out takes seconds: what it says is kept by its act, and worked out again when that has changed.)
    for (const [name, act] of Object.entries(PIPS)) out[name] = () => {
        const path = home && `${home}/viewer/gone/${name}.said.json`, key = [...`${ground} ${tread} ${JSON.stringify(act)}`].reduce((h, c) => (31 * h + c.charCodeAt(0)) >>> 0, 7); if (path && fs.existsSync(path)) { const was = JSON.parse(fs.readFileSync(path, 'utf8')); if (was.key === key) return was.said; }
        const said = peeped(act); if (path) fs.writeFileSync(path, JSON.stringify({ key, said })); return said;
    };
    const peeped = (act) => {
        const { S, n, steps, rate } = crowded(act), all = [];
        for (let i = 0; i < n; i++) {
            const own = 1 + 0.16 * (some(i) - 0.5) + (i === 0 ? 0.1 : 0); let was = 0, down = 0, last = -1;
            for (let s = 1; s < steps; s++) {
                const o = WIDE * (s * n + i), t = s / rate, g = S[o + SAYS.gape], fell = (S[o - WIDE * n + 1] - S[o + 1]) * rate, side = clamp(0.28 * S[o + SAYS.x], -0.7, 0.7);
                if (g > 0.3 && was <= 0.3 && t - last > 0.14) { const k = some(i + Math.round(7 * t)), f = 2900 * own * (0.94 + 0.12 * k), long = 0.11 + 0.05 * k; all.push({ at: t, graph: pipe({ long, f: [[0, f], [0.005, f * 1.34, 0.35 * long], [0.4 * long, f * 1.02, 0.55 * long]], a: [[0, 0], [0.002, 1, 0.02], [0.3 * long, 0, 0.6 * long]], second: 0.22, air: 0.12 }), gain: (n > 4 ? 0.07 : 0.11), pan: side, seed: 1 + i }); last = t; }
                if (down > 0.7 && fell < 0.25 * down) { all.push({ at: t, graph: tread(0.03, ground, { hard: 0.6 }), gain: 0.06 * clamp(down, 0.5, 3), pan: side, seed: 1 + ((i + Math.round(9 * t)) % 9) }); down = 0; } else down = fell > 0 ? Math.max(down, fell) : fell < -0.2 ? 0 : down; was = g;
            }
        }
        // (A crowd of them is not to be a siren: no more than so many at once.)
        all.sort((a, b) => a.at - b.at); const kept = []; for (const e of all) if (kept.filter((k) => e.at - k.at < 0.07).length < 4) kept.push(e); return kept;
    };
    // (She tells it with her wings: each straight run is a buzz, beaten as her body wags.)
    out.bees_tell = () => {
        const she = HIVES.bees_tell.who.find((w) => w.name === 'she').score.parts.waggle, runs = []; for (let i = 0; i + 1 < she.length; i++) if (she[i][1] > 0 && she[i + 1][1] === 0) runs.push([she[i][0], she[i + 1][0], she[i][1]]);
        return runs.map(([a, b, k], i) => { const long = b - a + 0.1, beats = []; for (let t = 0; t < long; t += 1 / 15) beats.push([t, 0.12], [t + 0.02, 1], [t + 0.045, 0.2]); return { at: a, graph: { nodes: { a: { type: 'track', frames: beats.map(([time, value]) => ({ time, value })) }, f: { type: 'noise', color: 'brown', gain: 9 }, m: { type: 'mix', inputs: [262, 'f'] }, o: { type: 'osc', wave: 'saw', freq: 'm' }, b: { type: 'filter', mode: 'lowpass', input: 'o', cutoff: 1500, q: 0.7, gain: 'a' } }, output: 'b', duration: long }, gain: 0.1 * clamp(k, 0.5, 1.2), seed: 2 + i }; });
    };
    // (Thousands of wings: a wash that swells each time the whole of it goes somewhere, and roars where it is frightened.)
    for (const [name, S] of Object.entries(FLOCKS)) out[name] = (time) => S.will.slice(1).filter((w) => w[0] < time - 1).flatMap((w, i) => { const was = S.will[i], far = Math.hypot(w[1] - was[1], w[2] - was[2], w[3] - was[3]) + Math.abs(w[5] - was[5]) + Math.abs(w[4] - was[4]), over = w.at(-1), long = over + 1.6, hard = clamp(far / 22, 0.2, 1); return [{ at: w[0], graph: air({ long, f: [[0, 700], [0.05, 1500 + 900 * hard, 0.5 * over], [0.6 * over, 620, 0.9 * over]], a: [[0, 0], [0.02, hard, 0.45 * over], [0.5 * over, 0, long - 0.5 * over - 0.05]], q: 0.5 }), gain: 0.3, pan: clamp(0.03 * (was[1] + w[1])), seed: 1 + i }]; });
    // (A drop: it is a splash, and bubbles, whenever it becomes something else; a note each time it lands.)
    for (const [name, S] of Object.entries(OOZES)) out[name] = (time) => [
        ...(S.start?.up ? [{ at: Math.sqrt(2 * S.start.up / 9.81), graph: swish(0.7, 2600, 500, 'white'), gain: 0.5 }, { at: Math.sqrt(2 * S.start.up / 9.81), graph: { matter: 'flop', pats: 4, ground }, gain: 0.5 }] : []),
        ...S.wishes.filter((w) => w.t > 0 && w.t < time - 1).flatMap((w, i) => Array.from({ length: 7 }, (_, j) => { const u = some(j, 0.414), f = 190 + 420 * some(i + 3 * j); return { at: w.t + 0.1 + 0.95 * u * (w.over ?? 1), graph: bloop(0.16 + 0.12 * some(j), f, f * (w.form === 'pool' ? 0.55 : 1.9)), gain: 0.16, pan: 0.5 * (some(j + i) - 0.5), seed: 1 + j }; })),
        ...(S.hops ?? []).flatMap((h, i) => [{ at: h.t, graph: bloop(0.2, 170, 430 + 260 * h.up), gain: 0.3, seed: 3 + i }, { at: h.t + h.air + 0.16, graph: bloop(0.28, 330, 120), gain: 0.36, seed: 5 + i }, { at: h.t + h.air + 0.16, graph: swish(0.22, 1900, 500, 'white'), gain: 0.08 + 0.12 * h.up, seed: 7 + i }]),
    ];
    // (A fire: it flaps and ticks as high as it stands; the wind that blows on it; what its mouth says is breath.)
    for (const [name, S] of Object.entries(FLAMES)) out[name] = (time) => { const high = S.parts.tall, seen = high.filter((k) => k[0] < time), W = S.wind; return [
        { at: 0, graph: air({ long: time - 0.1, f: [[0, 260], [20, 200], [44, 330], [time - 0.2, 260]], a: [[0, 0], ...seen.filter((k) => k[0] > 0).map(([t, v, over]) => [t, clamp(1.5 * v) ** 1.5, Math.min(over, 0.6)])], color: 'brown', q: 0.5 }), gain: 0.5, seed: 3 },
        { at: 0, graph: { nodes: { a: { type: 'track', frames: [{ time: 0, value: 0.6 }, ...seen.filter((k) => k[0] > 0).map(([t, v]) => ({ time: t, value: 2 + 46 * clamp(v) }))] }, k: { type: 'impulses', shape: 'impulse', rate: 'a', jitter: 1, ampJitter: 0.95 }, r: { type: 'resonator', input: 'k', freq: 2100, modes: [{ ratio: 1, decay: 0.006, gain: 1 }, { ratio: 1.73, decay: 0.004, gain: 0.6 }, { ratio: 0.44, decay: 0.009, gain: 0.7 }] } }, output: 'r', duration: time - 0.1 }, gain: 0.35, seed: 5 },
        { at: 0, graph: air({ long: time - 0.1, f: W.map(([t, v]) => [t, 260 + 28 * v]), a: [[0, 0], ...W.slice(1).map(([t, v, , over]) => [t, clamp(v / 24) ** 1.3, over])], q: 1.2 }), gain: 0.75, pan: -0.25, seed: 7 },
        ...S.parts.mouth.filter((m) => m[1] >= 0.5 && m[0] < time - 1).map(([t, v], i) => ({ at: t, graph: throat({ long: 0.4, f: [[0, 420], [0.03, 620 + 160 * v, 0.14], [0.2, 430, 0.18]], a: [[0, 0], [0.01, v, 0.06], [0.16, 0, 0.2]], vowel: 'o', tract: 1.9, breath: 1.6, open: 0.75 }), gain: 0.2, seed: 11 + i })),
    ]; };
    // (Paper: it creaks and rasps as it bends; a drop on it is a tap on a drum; its rain.)
    for (const [name, S] of Object.entries(PAPERS)) out[name] = (time) => { const bends = ['arch', 'curl', 'nose', 'al', 'ar', 'bl', 'br', 'c', 'd'].flatMap((k) => { let was = 0; return (S.parts[k] ?? []).map(([t, v, over = 0.3]) => { const by = Math.abs(v - was); was = v; return [t, by, over]; }); }).filter(([t, by]) => t > 0 && t < time - 1 && by > 0.22).sort((a, b) => a[0] - b[0]).filter((b, i, A) => !i || b[0] - A[i - 1][0] > 0.06); return [
        ...bends.map(([t, by, over], i) => ({ at: t, graph: { nodes: { a: { type: 'env', attack: 0.25 * over, decay: 0.7 * over, sustain: 0, release: 0.02 }, k: { type: 'impulses', shape: 'impulse', rate: 260, jitter: 1, ampJitter: 1 }, f: { type: 'filter', mode: 'bandpass', input: 'k', cutoff: 2300 + 900 * some(i), q: 0.8, gain: 'a' } }, output: 'f', duration: over + 0.06 }, gain: 0.5 * clamp(by, 0.25, 1), pan: 0.3 * (some(i) - 0.5), seed: 1 + i % 6 })),
        ...(S.rain?.drops ?? []).map((d, i) => ({ at: d.t, graph: d.on ? struck({ freq: 210 + 130 * some(i), hard: 0.003, modes: [[1, 0.06, 1], [1.6, 0.04, 0.6], [2.4, 0.03, 0.4], [5.1, 0.012, 0.25]] }) : bloop(0.05, 900, 1500), gain: d.on ? 0.5 : 0.1, seed: 1 + i % 5 })), ...(S.rain?.falls ? [{ at: 0, graph: raining({ long: time - 0.1, a: S.rain.falls.map(([t, v, over]) => (over ? [t, v, over] : [t, v])), drops: 0.35 }), gain: 0.36, seed: 9 }] : []),
        ...(S.flights ?? []).filter((f) => !f.floats && f.at < time - 1).map((f, i) => ({ at: f.at, graph: swish(1.4, 600, 1500), gain: 0.3, seed: 21 + i })),
    ]; };
    // (Stones: each knock where two of them met, as hard as they met; the same stone rings the same. And the jaw, stone on stone.)
    for (const name of [...Object.keys(CAIRNS), 'cairn_makes', 'cairn_made']) out[name] = (time) => {
        const path = `${home}/viewer/gone/${name}.json`, small = name === 'cairn_made' ? 1.7 : 1, all = []; if (home && fs.existsSync(path)) for (const h of JSON.parse(fs.readFileSync(path, 'utf8')).hits ?? []) { const f = small * (310 + 620 * some(h.who ?? 0)), hard = clamp(h.hard, 0.1, 1.2); if (all.filter((e) => Math.abs(e.at - h.t) < 0.02).length < 3) all.push({ at: h.t, graph: struck({ freq: f, hard: 0.002 + 0.002 * some(h.who ?? 0, 0.3), modes: [[1, 0.07, 1], [1.83, 0.05, 0.7], [2.71, 0.03, 0.55], [4.9, 0.012, 0.4]] }), gain: 0.7 * hard, pan: clamp(0.4 * (h.at?.[0] ?? 0)), seed: 1 + (h.who ?? 0) % 7 }); }
        for (const [t, v, over] of CAIRNS[name]?.parts.jaw ?? []) if (v >= 0.5 && t < time - 1.2) all.push({ at: t, graph: { nodes: { a: track0([[0, 0], [0.05, 1], [over, 0.6], [over + 0.25, 0]]), k: { type: 'impulses', shape: 'impulse', rate: 34, jitter: 0.6, ampJitter: 0.7 }, r: { type: 'resonator', input: 'k', freq: 240 * small, modes: [{ ratio: 1, decay: 0.03, gain: 1 }, { ratio: 2.6, decay: 0.014, gain: 0.7 }, { ratio: 5.3, decay: 0.006, gain: 0.4 }] }, g: { type: 'mul', a: 'r', b: 'a' } }, output: 'g', duration: over + 0.3 }, gain: 0.45 * clamp(v, 0, 1), seed: 3 });
        return all;
    };
    // (Cloth: it flaps as hard as the wind blows and as fast as it goes; nobody in it has any breath but the cloth's.)
    for (const [name, S] of Object.entries(WRAITHS)) out[name] = (time) => {
        const P = S.place, W = S.wind ?? [[0, 0, 0, 0]], hush = []; for (let t = 0; t < time - 0.3; t += 0.25) { let i = 0; while (i + 2 < P.length && t > P[i + 1][0]) i++; const a = P[i], b = P[Math.min(P.length - 1, i + 1)], d = Math.max(0.1, b[0] - a[0]), goes = t < b[0] ? (Math.hypot(b[1] - a[1], b[2] - a[2]) + 0.45 * Math.abs(b[3] - a[3])) / d : 0, blows = Math.abs((W.filter((w) => w[0] <= t).at(-1) ?? W[0])[1]); hush.push([t, clamp(0.06 + 0.35 * goes + 0.1 * blows, 0, 1.2)]); }
        hush[0][1] = 0; hush.push([time - 0.1, 0]); return [{ at: 0, graph: air({ long: time - 0.05, f: hush.map(([t, v]) => [t, 420 + 900 * v]), a: hush, q: 0.55 }), gain: 0.32, seed: 3 }, { at: 0, graph: { nodes: { v: track0(hush.map(([t, v]) => [t, 1.2 + 7 * v])), a: track0(hush.map(([t, v]) => [t, v * v])), k: { type: 'impulses', shape: 'hann', rate: 'v', jitter: 0.7, length: 0.05, ampJitter: 0.8 }, n: { type: 'noise', color: 'pink' }, m: { type: 'mul', a: 'n', b: 'k' }, b: { type: 'filter', mode: 'bandpass', input: 'm', cutoff: 620, q: 0.6, gain: 'a' } }, output: 'b', duration: time - 0.05 }, gain: 1.1, seed: 5 }];
    };
    // (Wire: a twang that slides from what it was to what it will be; a spring each time it hops.)
    const twang = (long, from, to) => ({ nodes: { f: track0([[0, from], [0.7 * long, to], [long, to]]), w: { type: 'osc', wave: 'sine', freq: 11 }, d: { type: 'env', attack: 0.002, decay: 0.5 * long, sustain: 0, release: 0.02 }, wob: { type: 'mul', a: 'w', b: 'd' }, f2: { type: 'mul', a: 'f', b: 2.76 }, up: { type: 'mix', inputs: ['f', { node: 'wob', weight: 0.09 * from }] }, o: { type: 'osc', wave: 'triangle', freq: 'up' }, o2: { type: 'osc', wave: 'sine', freq: 'f2', gain: 0.3 }, e: { type: 'env', attack: 0.002, decay: long * 0.9, sustain: 0, release: 0.03 }, m: { type: 'mix', inputs: ['o', 'o2'], gain: 'e' } }, output: 'm', duration: long });
    for (const [name, S] of Object.entries(WIRES)) out[name] = (time) => [...S.shapes.filter((s) => s.t > 0).map((s, i) => ({ at: s.t, graph: twang((s.over ?? 1) + 0.9, 150 + 45 * ((3 * i) % 5), 190 + 60 * ((2 * i + 1) % 5)), gain: 0.3, seed: i + 1, echo: 0.1 })), ...(S.hops ?? []).flatMap(([t, high, takes], i) => [{ at: t, graph: twang(0.5, 130, 260 + 260 * high), gain: 0.22, seed: 11 + i }, { at: t + takes, graph: struck({ freq: 900, hard: 0.0015, modes: [[1, 0.2, 1], [2.76, 0.14, 0.6], [5.4, 0.07, 0.4]] }), gain: 0.4 * clamp(0.4 + high), seed: 12 + i }])].filter((e) => e.at < time - 0.3);
    // (The one that dances for somebody drums on the ground and purrs; hers is told by what she does.)
    for (const [name, S] of Object.entries(STRUTS)) out[name] = (time) => [S.he, S.she].filter(Boolean).flatMap((w, j) => {
        const K = w.parts?.drum ?? [], all = []; for (let i = 0; i + 1 < K.length; i++) if (K[i][1] > 0.3) for (let t = K[i][0], k = 0; t < K[i + 1][0] && t < time - 0.3; t += 0.077, k++) all.push({ at: t, graph: struck({ freq: 190 + 25 * (k % 3), hard: 0.004, modes: [[1, 0.04, 1], [2.2, 0.02, 0.5]] }), gain: 0.08 * K[i][1] * (k % 4 ? 0.6 : 1), pan: j ? 0.3 : -0.1, seed: 1 + k % 5 });
        for (const [i, h] of (w.hops ?? []).entries()) all.push({ at: h.t + h.takes, graph: tread(0.04, ground), gain: 0.2, pan: j ? 0.3 : -0.1, seed: 1 + i % 9 }); return all; });
    // (The suitor's train: its feathers rattled against one another, many at once.)
    for (const [name, S] of Object.entries(COURT)) out[name] = (time) => { const K = S.he.moves?.rattle ?? S.he.rattle ?? []; return [{ at: 0, graph: { nodes: { a: track0([[0, 0], ...K.flatMap(([t, v, over], i) => [[t, i ? K[i - 1][1] : 0], [t + over, v]]), [time - 0.2, K.at(-1)?.[1] ?? 0], [time - 0.1, 0]]), k: { type: 'impulses', shape: 'impulse', rate: 420, jitter: 1, ampJitter: 1 }, s: { type: 'osc', wave: 'sine', freq: 24 }, w: { type: 'mix', inputs: [0.55, { node: 's', weight: 0.45 }] }, b: { type: 'filter', mode: 'bandpass', input: 'k', cutoff: 4300, q: 0.8, gain: 'a' }, g: { type: 'mul', a: 'b', b: 'w' } }, output: 'g', duration: time - 0.05 }, gain: 0.6, seed: 4 }, ...[S.he, S.she].flatMap((s, k) => perched({ ...s, time, once: true }, time, { weight: 0.05 }).map((e) => ({ ...e, pan: (k ? 0.3 : -0.3) + (e.pan ?? 0), seed: e.seed + 40 * k })))].filter((e) => e.at < time - 0.2); };
    // (A robin: startled, put out, sneezing; and in the end, as if nothing had happened, a song.)
    // Its calls and its songs are an American robin's (songs.js); another answers it, some way off. All the rest is what it touches: its hops, its bill in the soil, the worm sticking in its hole, its wings, its feathers.
    out.robin_worm = () => {
        const on = (t) => (t < 43.3 ? 'soil' : 'grass'), pulled = [];
        for (const [from, to] of HELD) { const K = TUGS.filter((k) => k[0] > from && k[0] < to), P = [[0, 0]]; for (const [i, k] of K.entries()) { const was = TUGS[TUGS.indexOf(k) - 1], up = k[1] - (i ? was[1] : 0.05), t = k[0] - from, over = k.at(-1), hard = up > 0 ? Math.min(1, 0.35 + 1.6 * up / Math.sqrt(over)) : 0.1; P.push([t, 0.08], [t + 0.35 * over, hard], [t + over, 0.4 * hard]); } P.push([to - from, 0.5]); pulled.push({ at: from, graph: { matter: 'strain', pulls: P.filter((p, i) => !i || p[0] > P[i - 1][0]) }, gain: 0.085, seed: 3 + from }); }
        return [
            ...SAID.map(([at, says, of, count], i) => ({ at, graph: { matter: 'bird', who: 'robin', says, of, count }, gain: { song: 0.3, peek: 0.26, tut: 0.17 }[says], ...(at > 45 ? { pan: -0.75, far: 0.12, echo: 0.12 } : { pan: -0.04 }), seed: 1 + i })),
            { at: 4.3, graph: { matter: 'bird', says: 'song', of: 21, count: 4 }, gain: 0.055, pan: 0.75, far: 0.45, echo: 0.25, seed: 2 }, { at: 16.2, graph: { matter: 'bird', says: 'song', of: 22, count: 5 }, gain: 0.045, pan: 0.75, far: 0.45, echo: 0.25, seed: 3 }, { at: 42.9, graph: { matter: 'bird', says: 'song', of: 23, count: 4 }, gain: 0.065, pan: 0.75, far: 0.45, echo: 0.25, seed: 4 },
            // (It goes out of sight to the left; so do its feet.)
            ...perched(SPEC, SPEC.time, { on }).map((e) => ({ ...e, pan: e.pan - 0.75 * clamp((e.at - 43) / 2.5), gain: e.gain * (1 - 0.5 * clamp((e.at - 43) / 2.5)) })), { at: 37.14, graph: { matter: 'stab' }, gain: 0.17, seed: 4 }, ...pulled,
            { at: 13.0, graph: { matter: 'free' }, gain: 0.1, seed: 2 }, { at: 24.9, graph: { matter: 'free' }, gain: 0.2, seed: 1 }, { at: 34.57, graph: { matter: 'flop' }, gain: 0.2, seed: 2 }, { at: 35.3, graph: { matter: 'strain', pulls: [[0, 0], [0.3, 0.25], [0.6, 0.1], [0.9, 0.28], [1.3, 0.1], [1.4, 0]] }, gain: 0.035, seed: 5 },
            { at: 34.27, graph: { matter: 'flutter', beats: [[0, 0.8]] }, gain: 0.11, seed: 3 },
            // (Two little gasps, a longer one; and it goes off.)
            ...[[33.3, 0.14, 0.03], [33.65, 0.16, 0.045], [34.04, 0.2, 0.07]].map(([at, long, gain], i) => ({ at, graph: swish(long, 1900, 3600 + 500 * i), gain, seed: 1 + i })), { at: 34.285, graph: { matter: 'tsip' }, gain: 0.34, seed: 1 },
        ];
    };
    return out;
}
/** What wings do, and fire, of an act as it was judged (gone/<name>): a whoosh at each downstroke; the roar of each breath. `weight` 0 a bird .. 1 a dragon. */
export function borne({ about, all }, { air, struck }, { weight, pan = 0, quieter = 1, fire = weight }) {
    if (!about.names) return []; const out = [], { wide, steps, rate, time, marks } = about, o = 16 * about.names.length + about.legs + 4;
    if (about.wings) { const every = Math.max(1, Math.round(rate / 60)), dt = every / rate; let top = all[o + 1], from = 0, was = top; for (let s = every; s < steps; s += every) { const up = all[wide * s + o + 1], folded = all[wide * s + o]; if (up > was) { if (top - was > 0.35 && s / rate - from > 0.07 && folded < 0.6) { const long = s / rate - from, f = 950 * (1 - weight) + 130; out.push({ at: Math.max(0, from), graph: air({ long: 1.7 * long + 0.1, f: [[0, 0.7 * f], [0.02, 1.7 * f, 0.7 * long], [0.8 * long, 0.6 * f, 0.8 * long]], a: [[0, 0], [0.01, 1, 0.6 * long], [0.7 * long, 0, long]], q: 0.6, color: weight > 0.5 ? 'brown' : 'pink' }), gain: (0.22 + 0.6 * weight) * clamp((top - was) / 1.3, 0.3, 1.1) * quieter, pan, seed: 1 + out.length % 5 }); } top = up; from = s / rate; } else if (up > top - 0.02) from = s / rate; was = up; } }
    for (const [a, b, hard] of marks?.fire ?? []) { const long = b - a; out.push({ at: a, graph: air({ long: long + 1.6, f: [[0, 300], [0.02, 620, 0.3], [long, 180, 1.2]], a: [[0, 0], [0.01, 1, 0.14], [0.8 * long, 0.75, 0.2 * long], [long, 0, 1.4]], color: 'brown', q: 0.35 }), gain: 1.5 * hard * fire * quieter, pan, seed: 3, echo: 0.5 }, { at: a, graph: air({ long: long + 0.9, f: [[0, 1400], [0.02, 3000, 0.25], [long, 900, 0.7]], a: [[0, 0], [0.01, 1, 0.08], [0.7 * long, 0.6, 0.3 * long], [long, 0, 0.7]], q: 0.4 }), gain: 0.5 * hard * fire * quieter, pan, seed: 4, echo: 0.3 }); }
    // (A shell: knocked, taken up, put on, set down; the feet of who lives in it.)
    if (marks?.shell) { const S = marks.shell, knock = (at, f, gain, seed) => out.push({ at, graph: struck({ freq: f, hard: 0.003, modes: [[1, 0.09, 1], [2.3, 0.05, 0.6], [3.9, 0.03, 0.4], [6.4, 0.014, 0.25]] }), gain, pan, seed }); for (const [i, t] of S.rocks.entries()) knock(t, 620 + 40 * i, 0.7, 1 + i); for (const [i, h] of S.holds.entries()) knock(h.t + 0.6 * h.over, 480, 0.45, 5 + i); for (const t of [14.85, 15.09, 15.33, 15.57]) if (t < time) knock(t, 900, 0.3, 9); const w = S.walk; for (let t = w[0][0], i = 0; t < time - 0.4; t += 0.075, i++) if (t < w[1][0] || t > w[2][0]) knock(t, 1900 + 300 * (i % 3), 0.12 * (1 - 0.6 * (t - w[0][0]) / (time - w[0][0])), 1 + i % 4); }
    // (The shoal skimming shallow tidal water with its broad bill, and draining silt & water back onto the flat.)
    for (const [i, [a, b]] of (marks?.skims ?? []).entries()) out.push({ at: a, graph: { matter: 'skim', long: Math.max(0.4, b - a), sweeps: Math.max(2, Math.round((b - a) / 1.15)) }, gain: 0.36 * quieter, pan, seed: 3 + i });
    for (const [i, t] of (marks?.drains ?? []).entries()) out.push({ at: t, graph: { matter: 'drain', long: 1.35 }, gain: 0.26 * quieter, pan, seed: 11 + i });
    // (The shear: smooth wind-rush over outstretched wings during a silent glide, and a fierce high-altitude cross-gust whistling off bare rock.)
    if (marks?.glide) {
        const [a, b] = marks.glide, long = Math.max(1, b - a);
        out.push({ at: a, graph: air({ long, f: [[0, 380], [0.35 * long, 820], [0.7 * long, 640], [long, 360]], a: [[0, 0], [0.2 * long, 0.85], [0.75 * long, 0.7], [long, 0]], q: 0.55 }), gain: 0.24 * quieter, pan, seed: 7 });
    }
    if (marks?.gust) {
        const [a, b] = marks.gust, long = Math.max(2, b - a);
        out.push(
            { at: a, graph: air({ long, f: [[0, 260], [0.22 * long, 740], [0.42 * long, 1180], [0.72 * long, 820], [long, 280]], a: [[0, 0], [0.18 * long, 0.45], [0.34 * long, 1.0], [0.76 * long, 0.72], [long, 0]], q: 0.75 }), gain: 0.42 * quieter, pan: 0.28, seed: 13 },
            { at: a + 1.2, graph: air({ long: long - 1.5, f: [[0, 920], [0.35 * (long - 1.5), 2150], [0.7 * (long - 1.5), 1450], [long - 1.5, 860]], a: [[0, 0], [0.25 * (long - 1.5), 0.95], [0.7 * (long - 1.5), 0.6], [long - 1.5, 0]], q: 2.2 }), gain: 0.22 * quieter, pan: 0.35, seed: 17 },
        );
    }
    return out.filter((e) => e.at < time - 0.2);
}
