// Stones: each knock where two of them met, as hard as they met (its judged hits); the same stone rings the same. And the jaw, stone on stone.
import { CAIRNS } from "../../acts/cairns.js";
import { clamp, some } from "../../sound/kit.js";
const fs = require('fs');
const track0 = (K) => { const frames = []; for (const [time, value] of K) { const last = frames.at(-1); if (last && time <= last.time) { if (time > last.time - 1e-6) last.value = value; continue; } frames.push({ time, value }); } return { type: 'track', frames }; };
const knocks = (name) => (time, { home, struck }) => {
    const path = `${home}/viewer/gone/${name}.json`, small = name === 'cairn_made' ? 1.7 : 1, all = []; if (home && fs.existsSync(path)) for (const h of JSON.parse(fs.readFileSync(path, 'utf8')).hits ?? []) { const f = small * (310 + 620 * some(h.who ?? 0)), hard = clamp(h.hard, 0.1, 1.2); if (all.filter((e) => Math.abs(e.at - h.t) < 0.02).length < 3) all.push({ at: h.t, graph: struck({ freq: f, hard: 0.002 + 0.002 * some(h.who ?? 0, 0.3), modes: [[1, 0.07, 1], [1.83, 0.05, 0.7], [2.71, 0.03, 0.55], [4.9, 0.012, 0.4]] }), gain: 0.7 * hard, pan: clamp(0.4 * (h.at?.[0] ?? 0)), seed: 1 + (h.who ?? 0) % 7 }); }
    for (const [t, v, over] of CAIRNS[name]?.parts.jaw ?? []) if (v >= 0.5 && t < time - 1.2) all.push({ at: t, graph: { nodes: { a: track0([[0, 0], [0.05, 1], [over, 0.6], [over + 0.25, 0]]), k: { type: 'impulses', shape: 'impulse', rate: 34, jitter: 0.6, ampJitter: 0.7 }, r: { type: 'resonator', input: 'k', freq: 240 * small, modes: [{ ratio: 1, decay: 0.03, gain: 1 }, { ratio: 2.6, decay: 0.014, gain: 0.7 }, { ratio: 5.3, decay: 0.006, gain: 0.4 }] }, g: { type: 'mul', a: 'r', b: 'a' } }, output: 'g', duration: over + 0.3 }, gain: 0.45 * clamp(v, 0, 1), seed: 3 });
    return all;
};
export const SOUNDS = Object.fromEntries([...Object.keys(CAIRNS), 'cairn_makes', 'cairn_made'].map((name) => [name, knocks(name)]));
