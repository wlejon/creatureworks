// The world's part of what is heard: each place's own sound with nobody in it, who else is about there
// by day, and what is underfoot. Nothing here knows of any creature: whoever is in a place is heard on its
// ground, in its air, with its echo (world.js plays it).
//   placeOf(where) -> { ground (matter.js's GROUNDS), stands (whether there is anything to stand on), water (under it) }
//   beds(where, light) -> [[how loud, graph or voices.js loop, s long, pan]...]      ABOUT[where]: [songs, s apart]
// The weather is the world's too: an act may ask for it (kit.weather), saying when and how hard, and the world says what it sounds like.
//   WEATHER.rain({ long, a: how hard as keys, drops }) -> graph     .wind(at, long, loud, low, high) -> a sound     .gale(at, long, quieter) -> sounds: wind whistling off rock
import { UNDERFOOT } from "../lib/sound/matter.js";
import { air, track } from "./kit.js";

/** What it is to be in each place: its ground, whether there is any to stand on, whether it is under water; and its weather. */
export const placeOf = (where) => ({ ground: UNDERFOOT[where] ?? 'earth', stands: where !== 'clouds' && where !== 'sea', water: where === 'sea', weather: WEATHER });
export const WEATHER = {
    /** Rain: its wash, and drops in it. */
    rain: ({ long, a, drops = 1 }) => ({ layers: { wash: { nodes: { a: track(a), n: { type: 'noise', color: 'pink' }, h: { type: 'filter', mode: 'highpass', input: 'n', cutoff: 1300, q: 0.6 }, l: { type: 'filter', mode: 'lowpass', input: 'h', cutoff: 7500, q: 0.6, gain: 'a' } }, output: 'l' }, drops: { gain: drops, nodes: { a2: track(a), r: { type: 'mul', a: 'a2', b: 130 }, k: { type: 'impulses', shape: 'impulse', rate: 'r', jitter: 1, ampJitter: 0.95 }, p: { type: 'resonator', input: 'k', freq: 1900, modes: [{ ratio: 1, decay: 0.03, gain: 0.22 }, { ratio: 1.63, decay: 0.02, gain: 0.16 }, { ratio: 2.7, decay: 0.012, gain: 0.12 }], gain: 'a3' }, a3: track(a) }, output: 'p' } }, duration: long }),
    /** A gust of wind. */
    wind: (at, long, loud, low = 500, high = 1500) => ({ at, graph: air({ long, f: [[0, low], [0.45 * long, high], [long, 0.8 * low]], a: [[0, 0], [0.4 * long, 1], [long, 0]], q: 0.6 }), gain: loud, seed: 1 + Math.round(at) }),
    /** A fierce high cross-wind: its rush, and a whistle off bare rock a second after. */
    gale: (a, long, quieter = 1) => [
        { at: a, graph: air({ long, f: [[0, 260], [0.22 * long, 740], [0.42 * long, 1180], [0.72 * long, 820], [long, 280]], a: [[0, 0], [0.18 * long, 0.45], [0.34 * long, 1.0], [0.76 * long, 0.72], [long, 0]], q: 0.75 }), gain: 0.42 * quieter, pan: 0.28, seed: 13 },
        { at: a + 1.2, graph: air({ long: long - 1.5, f: [[0, 920], [0.35 * (long - 1.5), 2150], [0.7 * (long - 1.5), 1450], [long - 1.5, 860]], a: [[0, 0], [0.25 * (long - 1.5), 0.95], [0.7 * (long - 1.5), 0.6], [long - 1.5, 0]], q: 2.2 }), gain: 0.22 * quieter, pan: 0.35, seed: 17 },
    ],
};

const slow = (rate, deep, at) => ({ type: 'osc', wave: 'sine', freq: rate, pm: at });
/** One of voices.js's loops, `[name, seed, how]`, swelling `deep` of itself as a breeze does: never twice alike, and never with the loop. */
const voice = (name, seed, how, deep = 0.6) => ({ voice: name, seed, how, deep });
/** The sound of a place with nobody in it: a loop of it. [how loud, graph, s long, pan] each. */
const BEDS = {
    shore: [[0.17, voice('air', 21, { low: 90, high: 700 }, 0.9), 0, -0.35], [0.05, voice('air', 22, { low: 900, high: 3800 }, 0.95), 0, 0.3], [0.1, voice('air', 23, { low: 220, high: 1300 }, 0.5), 0, 0.2]],   // (the swell on the rocks far below, and the wind over the edge)
    plain: [[0.12, voice('air', 1, { low: 220, high: 1300 }), 0, -0.3], [0.05, voice('air', 2, { low: 1400, high: 4800 }, 0.8), 0, 0.4]],
    fen: [[0.09, voice('air', 3, { low: 260, high: 1500 }), 0, -0.4], [0.11, voice('air', 4, { low: 1300, high: 4600 }, 0.8), 0, 0.35]],   // (the wind in sedge)
    moor: [[0.085, voice('air', 41, { low: 170, high: 1050 }, 0.75), 0, -0.35], [0.05, voice('air', 42, { low: 900, high: 3400 }, 0.85), 0, 0.4]],   // (the wind, with nothing in its way but stones and grass)
    canopy: [[0.07, voice('air', 27, { low: 320, high: 2100 }), 0, -0.25], [0.1, voice('leafage', 28, {}, 0.8), 0, 0.4], [0.06, voice('leafage', 29, {}, 0.6), 0, -0.6]],
    wood: [[0.12, voice('air', 5, { low: 300, high: 2400 }), 0, 0.3], [0.07, voice('leafage', 6, {}, 0.7), 0, -0.45]],
    ash: [[0.2, voice('air', 7, { low: 90, high: 620 }, 0.7), 0, 0], [0.03, voice('crackle', 8, { ticks: 1.5 }, 0.3), 0, 0.35]],
    snow: [[0.1, voice('air', 9, { low: 260, high: 1500 }, 0.8), 0, -0.3], [0.035, voice('air', 10, { low: 1800, high: 5200 }, 0.9), 0, 0.35]],
    garden: [[0.035, voice('air', 11, { low: 450, high: 2200 }), 0, 0.2], [0.025, voice('air', 12, { low: 2200, high: 6500 }, 0.8), 0, -0.4]],
    clouds: [[0.2, voice('air', 13, { low: 150, high: 1100 }, 0.7), 0, -0.25], [0.05, voice('air', 14, { low: 900, high: 3200 }, 0.9), 0, 0.3]],
    sea: [[0.05, { nodes: { n: { type: 'noise', color: 'brown' }, l1: slow(0.1667, 1, 0.2), g: { type: 'mix', inputs: [0.7, { node: 'l1', weight: 0.3 }] }, l: { type: 'filter', mode: 'lowpass', input: 'n', cutoff: 240, q: 0.8, gain: 'g' } }, output: 'l' }, 12, 0], [0.02, { nodes: { k: { type: 'impulses', shape: 'impulse', rate: 6, jitter: 1, ampJitter: 0.95 }, r: { type: 'resonator', input: 'k', freq: 1400, modes: [{ ratio: 1, decay: 0.02, gain: 0.5 }, { ratio: 1.9, decay: 0.012, gain: 0.4 }] } }, output: 'r' }, 12, 0.4]],
    night: [[0.035, voice('cricket', 15, { hz: 4150, chirps: 1.9 }, 0), 0, -0.6], [0.02, voice('cricket', 16, { hz: 4680, chirps: 2.4 }, 0), 0, 0.65], [0.05, voice('air', 17, { low: 260, high: 1700 }), 0, 0]],
    room: [[0.03, voice('air', 18, { low: 70, high: 320 }, 0.2), 0, 0]], hive: [[0.06, { nodes: { a: { type: 'osc', wave: 'saw', freq: 228 }, b: { type: 'osc', wave: 'saw', freq: 236.5 }, c: { type: 'osc', wave: 'saw', freq: 117 }, l1: slow(0.25, 1, 0.1), g: { type: 'mix', inputs: [0.8, { node: 'l1', weight: 0.2 }] }, m: { type: 'mix', inputs: [{ node: 'a', weight: 0.4 }, { node: 'b', weight: 0.4 }, { node: 'c', weight: 0.4 }], gain: 'g' }, l: { type: 'filter', mode: 'lowpass', input: 'm', cutoff: 620, q: 0.7 } }, output: 'l' }, 12, 0]],
    pond: [[0.05, voice('air', 19, { low: 400, high: 2200 }), 0, -0.3], [0.035, voice('flow', 20, { low: 260, high: 1500, eddies: 8 }, 0.4), 0, 0.2], [0.012, voice('cricket', 21, { hz: 5000, chirps: 2.1 }, 0), 0, 0.6]],
    flats: [[0.065, voice('air', 22, { low: 190, high: 1150 }), 0, -0.35], [0.038, voice('air', 23, { low: 1100, high: 3800 }, 0.75), 0, 0.35], [0.028, voice('flow', 24, { low: 220, high: 1200, eddies: 5 }, 0.5), 0, 0.1]],
    spires: [[0.065, voice('air', 25, { low: 160, high: 980 }, 0.65), 0, -0.35], [0.036, voice('air', 26, { low: 1250, high: 4200 }, 0.85), 0, 0.4]],
};
/** Who else is about by day, far off: songs of voices.js, and how far apart (s). */
export const ABOUT = { garden: [['goldfinch', 'willowWarbler'], 13], wood: [['wren', 'chaffinch', 'blackbird'], 9], canopy: [['blackbird', 'goldfinch', 'wren'], 8], fen: [['curlew', 'dipper'], 17], plain: [['willowWarbler'], 19], flats: [['curlew'], 22], moor: [['curlew', 'willowWarbler'], 23] };
export const beds = (where, light) => BEDS[light === 'night' || light === 'moon' ? 'night' : light === 'room' || light === 'hive' || light === 'pond' ? light : where] ?? BEDS.plain;
