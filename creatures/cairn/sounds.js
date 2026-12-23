// Stones: each knock of one on another is what it weighs and how fast it came (sound/things.js). Its voice is its jaw, stone ground on stone.
import { CAIRNS } from "../../acts/cairns.js";
import { clamp, track } from "../../sound/kit.js";
import { stony } from "../../sound/things.js";
/** How large the little one is that another makes, and how fast it goes (creature.jsonc's `small`): it is heard in the act that makes it. */
const SMALL = 0.42, PACE = 1.55;
const jaw = (name, time, high) => (CAIRNS[name]?.parts.jaw ?? []).filter(([t, v]) => v >= 0.5 && t < time - 1.2).map(([t, v, over]) => ({ at: t, graph: { nodes: { a: track([[0, 0], [0.05, 1], [over, 0.6], [over + 0.25, 0]]), k: { type: 'impulses', shape: 'impulse', rate: 34, jitter: 0.6, ampJitter: 0.7 }, r: { type: 'resonator', input: 'k', freq: 240 * high, modes: [{ ratio: 1, decay: 0.03, gain: 1 }, { ratio: 2.6, decay: 0.014, gain: 0.7 }, { ratio: 5.3, decay: 0.006, gain: 0.4 }] }, g: { type: 'mul', a: 'r', b: 'a' } }, output: 'g', duration: over + 0.3 }, gain: 0.45 * clamp(v, 0, 1), seed: 3 }));
export const VOICES = Object.fromEntries([...new Set([...Object.keys(CAIRNS), 'cairn_makes', 'cairn_made'])].map((name) => [name, (time, { ground }) => [...stony(name, ground, name === 'cairn_made' ? SMALL : 1), ...(name === 'cairn_makes' ? stony('cairn_made', ground, SMALL, PACE) : []),...jaw(name, time, name === 'cairn_made' ? 1.7 : 1)]]));
