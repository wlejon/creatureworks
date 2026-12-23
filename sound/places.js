// The world's part of what is heard: who else is about in each place by day, what is underfoot, and the
// weather. Nothing here knows of any creature: whoever is in a place is heard on its ground, in its air
// (world.js plays it). What a place sounds of by itself, and what it gives back, is scape.js.
//   placeOf(where) -> { ground (matter.js's GROUNDS), stands (whether there is anything to stand on), water (under it) }
//   beds(where, light) -> [[how loud, graph, s long, pan]...], of the two that no wind or water makes      ABOUT[where]: [songs, s apart]
// The weather is the world's too: an act may ask for it (kit.weather), saying when and how hard, and the world says what it sounds like.
//   WEATHER.rain({ long, a: how hard as keys }) -> graph     .wind(at, long, loud) -> a gust     .gale(at, long, quieter) -> sounds: wind whistling off rock
import { UNDERFOOT } from "../lib/sound/matter.js";
import { air, track } from "./kit.js";

/** What it is to be in each place: its ground, whether there is any to stand on, whether it is under water; and its weather. */
export const placeOf = (where) => ({ ground: UNDERFOOT[where] ?? 'earth', stands: where !== 'clouds' && where !== 'sea', water: where === 'sea', weather: WEATHER });
/** Something of lib/sound/goes.js's, for `long` s, as hard as `a` (keys) says. */
const goes = (of, long, a) => ({ matter: 'goes', of, long, keys: track(a).frames.map((k) => [k.time, k.value]) });
export const WEATHER = {
    rain: ({ long, a }) => goes('rain', long, a),
    wind: (at, long, loud) => ({ at, graph: goes('wind', long, [[0, 0], [0.4 * long, 1], [long, 0]]), gain: loud, seed: 1 + Math.round(at) }),
    /** A fierce high cross-wind: its rush, and a whistle off bare rock a second after. */
    gale: (a, long, quieter = 1) => [
        { at: a, graph: goes('wind', long, [[0, 0], [0.18 * long, 0.45], [0.34 * long, 1.0], [0.76 * long, 0.72], [long, 0]]), gain: 0.42 * quieter, pan: 0.28, seed: 13 },
        { at: a + 1.2, graph: air({ long: long - 1.5, f: [[0, 920], [0.35 * (long - 1.5), 2150], [0.7 * (long - 1.5), 1450], [long - 1.5, 860]], a: [[0, 0], [0.25 * (long - 1.5), 0.95], [0.7 * (long - 1.5), 0.6], [long - 1.5, 0]], q: 2.2 }), gain: 0.22 * quieter, pan: 0.35, seed: 17 },
    ],
};

const slow = (rate, deep, at) => ({ type: 'osc', wave: 'sine', freq: rate, pm: at });
/** Under water, and in a hive: loops of them. [how loud, graph, s long, pan] each. */
const BEDS = {
    sea: [[0.05, { nodes: { n: { type: 'noise', color: 'brown' }, l1: slow(0.1667, 1, 0.2), g: { type: 'mix', inputs: [0.7, { node: 'l1', weight: 0.3 }] }, l: { type: 'filter', mode: 'lowpass', input: 'n', cutoff: 240, q: 0.8, gain: 'g' } }, output: 'l' }, 12, 0], [0.02, { nodes: { k: { type: 'impulses', shape: 'impulse', rate: 6, jitter: 1, ampJitter: 0.95 }, r: { type: 'resonator', input: 'k', freq: 1400, modes: [{ ratio: 1, decay: 0.02, gain: 0.5 }, { ratio: 1.9, decay: 0.012, gain: 0.4 }] } }, output: 'r' }, 12, 0.4]],
    hive: [[0.06, { nodes: { a: { type: 'osc', wave: 'saw', freq: 228 }, b: { type: 'osc', wave: 'saw', freq: 236.5 }, c: { type: 'osc', wave: 'saw', freq: 117 }, l1: slow(0.25, 1, 0.1), g: { type: 'mix', inputs: [0.8, { node: 'l1', weight: 0.2 }] }, m: { type: 'mix', inputs: [{ node: 'a', weight: 0.4 }, { node: 'b', weight: 0.4 }, { node: 'c', weight: 0.4 }], gain: 'g' }, l: { type: 'filter', mode: 'lowpass', input: 'm', cutoff: 620, q: 0.7 } }, output: 'l' }, 12, 0]],
};
/** Who else is about by day, far off: songs of voices.js, and how far apart (s). */
export const ABOUT = { garden: [['goldfinch', 'willowWarbler'], 13], wood: [['wren', 'chaffinch', 'blackbird'], 9], canopy: [['blackbird', 'goldfinch', 'wren'], 8], fen: [['curlew', 'dipper'], 17], plain: [['willowWarbler'], 19], flats: [['curlew'], 22], moor: [['curlew', 'willowWarbler'], 23] };
export const beds = (where, light) => BEDS[['night', 'moon', 'room', 'pond', 'hive'].includes(light) ? light : where] ?? [];
