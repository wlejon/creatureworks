// What each act sounds like, made from nothing: throats, breath, steps, weather; all of it laid out along the act's own time, so it goes with what is seen.
//   soundtrack(name, { where, light, time }) -> { rate, left, right }       (a few hundred ms: sounder.js does it on a worker)
// SOUNDS[name](time) -> [{ at (s), graph, gain, pan (-1 its left .. 1), seed, long, echo: how much comes back off the hills, far: how much of its top is lost on the way }...]
import { VOICED } from "./voiced.js";
import { WRITTEN } from "../acts/scores.js"; import { ownScore } from "../acts/load.js";
import { spoken, THROATS, trodden } from "./mouths.js";
import { borne, tellings } from "./tellings.js";
import { sung } from "../acts/croons.js"; import { clashes, DUELLED } from "../motion/duel.js"; import { laid } from "../motion/rolling.js"; import { HOW } from "../motion/act.js";
import { goings, rustled, waded } from "./goings.js"; import { perching } from "./perched.js";
import { UPRIGHTS } from "../acts/uprights.js";
import { TEMPERS } from "../acts/tempers.js";
import { RESTS } from "../acts/rests.js";
import { SWUM } from "../acts/swims.js";
import { REEFS } from "../acts/reefs.js";
import { PLANTS } from "../acts/plants.js";
import { DUETS } from "../acts/duets.js";
import { DANCED, music } from "../acts/dances.js"; import { YAWNED } from "../acts/yawns.js";
import { SWUNG } from "../acts/swings.js"; import { swung } from "./hangs.js";
import { GROUNDS, MATTER, UNDERFOOT } from "../lib/sound/matter.js";
import * as voices from "./voices.js";
import { random } from "../lib/sound/noise.js";
const fs = require('fs'), SCORES = { ...WRITTEN, ...UPRIGHTS, ...TEMPERS, ...RESTS, ...DANCED, ...YAWNED, ...SWUM, ...REEFS, ...PLANTS, ...DUETS, ...SWUNG, ...DUELLED };
export const RATE = 48000; const TAU = 2 * Math.PI;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
/** Keys [t, value, over (s it takes)], or plain [t, value] points in straight lines, as a track. */
export const track = (keys) => { const out = []; let v = keys[0][1]; for (const [t, to, over] of keys) { if (over === undefined) { out.push({ time: Math.max(0, t), value: to }); v = to; continue; } for (let i = 0; i <= 8; i++) { const u = i / 8; out.push({ time: Math.max(0, t + over * u), value: v + (to - v) * u * u * (3 - 2 * u) }); } v = to; } const kept = []; for (const f of out) if (!kept.length || f.time > kept[kept.length - 1].time + 1e-5) kept.push(f); return { type: 'track', frames: kept }; };
/** A throat: `f` its pitch, `a` how loud, over `long` s. The rest as the engine's `voice` has it. */
export const throat = ({ long, f, a, f1, f2, rough, ...v }) => ({ nodes: { f: track(f), a: track(a), ...(f1 ? { one: track(f1) } : {}), ...(f2 ? { two: track(f2) } : {}), ...(rough ? { rough: track(rough) } : {}), v: { type: 'voice', freq: 'f', gain: 'a', ...(f1 ? { f1: 'one' } : {}), ...(f2 ? { f2: 'two' } : {}), ...(rough ? { sub: 'rough' } : {}), ...v } }, output: 'v', duration: long });
/** Air: noise through one band, whose middle and loudness go as told. */
export const air = ({ long, f, a, q = 0.8, color = 'pink', mode = 'bandpass' }) => ({ nodes: { f: track(f), a: track(a), n: { type: 'noise', color }, b: { type: 'filter', mode, input: 'n', cutoff: 'f', q, gain: 'a' } }, output: 'b', duration: long });
/** A whistle, a chirp: a pure tone and a little of its octave. */
export const pipe = ({ long, f, a, second = 0.18, air: hiss = 0 }) => ({ nodes: { f: track(f), a: track(a), g: { type: 'mul', a: 'f', b: 2 }, s: { type: 'osc', wave: 'sine', freq: 'f' }, o: { type: 'osc', wave: 'sine', freq: 'g', gain: second }, n: { type: 'noise', color: 'white', gain: hiss }, h: { type: 'filter', mode: 'bandpass', input: 'n', cutoff: 'f', q: 4 }, m: { type: 'mix', inputs: ['s', 'o', 'h'], gain: 'a' } }, output: 'm', duration: long });
/** Something struck: its notes, how long each rings. */
export const struck = ({ freq, modes, hard = 0.002, color = 'white' }) => ({ nodes: { e: { type: 'env', attack: 0.0004, decay: hard, sustain: 0, release: 0.002 }, n: { type: 'noise', color, gain: 'e' }, r: { type: 'resonator', input: 'n', freq, modes: modes.map(([ratio, decay, gain]) => ({ ratio, decay, gain })) } }, output: 'r', duration: Math.max(...modes.map((m) => m[1])) * 1.1 });
/** A foot comes down: `weight` 0 a mouse .. 1 a hill; on one of matter.js's GROUNDS; how.hard: 0.3 set down .. 1.5 stamped; how.long: how long it stands there. */
export const tread = (weight, ground = 'earth', how = {}) => { if (!GROUNDS[ground]) throw new Error(`no such ground: ${ground}`); return { matter: 'footfall', weight, ground, ...how }; };
/** Rain: its wash, and drops in it. `a`: how hard, as keys. */
export const raining = ({ long, a, drops = 1 }) => ({ layers: { wash: { nodes: { a: track(a), n: { type: 'noise', color: 'pink' }, h: { type: 'filter', mode: 'highpass', input: 'n', cutoff: 1300, q: 0.6 }, l: { type: 'filter', mode: 'lowpass', input: 'h', cutoff: 7500, q: 0.6, gain: 'a' } }, output: 'l' }, drops: { gain: drops, nodes: { a2: track(a), r: { type: 'mul', a: 'a2', b: 130 }, k: { type: 'impulses', shape: 'impulse', rate: 'r', jitter: 1, ampJitter: 0.95 }, p: { type: 'resonator', input: 'k', freq: 1900, modes: [{ ratio: 1, decay: 0.03, gain: 0.22 }, { ratio: 1.63, decay: 0.02, gain: 0.16 }, { ratio: 2.7, decay: 0.012, gain: 0.12 }], gain: 'a3' }, a3: track(a) }, output: 'p' } }, duration: long });

/** The sound of a place with nobody in it: a loop of it. [how loud, graph, s long, pan] each. */
const slow = (rate, deep, at) => ({ type: 'osc', wave: 'sine', freq: rate, pm: at });
/** One of voices.js's loops, `[name, seed, how]`, swelling `deep` of itself as a breeze does: never twice alike, and never with the loop. */
const voice = (name, seed, how, deep = 0.6) => ({ voice: name, seed, how, deep });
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
const ABOUT = { garden: [['goldfinch', 'willowWarbler'], 13], wood: [['wren', 'chaffinch', 'blackbird'], 9], canopy: [['blackbird', 'goldfinch', 'wren'], 8], fen: [['curlew', 'dipper'], 17], plain: [['willowWarbler'], 19], flats: [['curlew'], 22], moor: [['curlew', 'willowWarbler'], 23] };
/** Low-passes a clip, as the air does to what is far off: `far` 0 near .. 1 a mile. */
function dulled(a, far) { const k = 1 - Math.exp(-TAU * (9000 * (1 - far) ** 2 + 350) / RATE), out = new Float32Array(a.length); let y = 0, z = 0; for (let i = 0; i < a.length; i++) { y += k * (a[i] - y); z += k * (y - z); out[i] = z; } return out; }
function added(to, a, from, gain) { const n = Math.min(a.length, to.length - from); for (let i = Math.max(0, -from); i < n; i++) to[from + i] += gain * a[i]; }
function tiled(to, a, gain) { const n = a.length; for (let i = 0, j = 0; i < to.length; i++) { to[i] += gain * a[j]; if (++j === n) j = 0; } }
/** Nothing over full: what is near it is bent down to it. */
function held(a) { for (let i = 0; i < a.length; i++) { const v = a[i], m = Math.abs(v); if (m > 0.7) a[i] = Math.sign(v) * (0.7 + 0.28 * Math.tanh((m - 0.7) / 0.28)); } }
const MADE = new Map(), made = (graph) => { const k = JSON.stringify(graph); return MADE.get(k) ?? MADE.set(k, new SynthGraph(graph)).get(k); }, LOOPS = new Map();
/** A sound by itself: a graph's, something touched (matter.js), or a voice's song ({ song, of }). */
const heard = (graph, seed, params, long) => (graph.matter ? MATTER[graph.matter](RATE, graph, seed) : graph.song ? voices.song(RATE, graph.song, graph.of) : made(graph).render({ sampleRate: RATE, seed, params, maxDuration: long }).getChannelData(0));
/** A loop of voices.js, all along a place's sound, swelling as it will. */
function breezed(to, graph, gain) {
    const k = JSON.stringify([graph.voice, graph.seed, graph.how]), a = LOOPS.get(k) ?? LOOPS.set(k, voices[graph.voice](RATE, graph.seed, graph.how)).get(k), rnd = random(graph.seed + 400), deep = graph.deep, AT = 2.2 * RATE, K = Array.from({ length: Math.ceil(to[0].length / AT) + 2 }, () => rnd()), fast = Array.from({ length: 4 * K.length + 4 }, () => rnd()), between = (L, x) => { const i = Math.floor(x), u = x - i; return L[i] + (L[i + 1] - L[i]) * u * u * (3 - 2 * u); };
    for (let i = 0, j = 0, g = 0, step = 0; i < to[0].length; i++) { if (i % 480 === 0) { const x = i / AT, next = 1 - deep + 2 * deep * (0.75 * between(K, x) + 0.25 * between(fast, 4 * x)); if (!i) g = next; step = (next - g) / 480; } g += step; const v = g * a[j]; to[0][i] += gain[0] * v; to[1][i] += gain[1] * v; if (++j === a.length) j = 0; }
}
export const beds = (where, light) => BEDS[light === 'night' || light === 'moon' ? 'night' : light === 'room' || light === 'hive' || light === 'pond' ? light : where] ?? BEDS.plain;
export const SOUNDS = VOICED;
/** What is heard of an act: what was written for it; if nothing was, its breath, voice and feet, from its score and its judged steps. `home`: where the judged acts are kept. */
export async function heardOf(name, { home, where, time, kind, marks }) {
    if (SOUNDS[name]) return SOUNDS[name](time); const all = [], names = name.split('+'), ground = UNDERFOOT[where] ?? 'earth', told = tellings({ home, ground, air, pipe, struck, tread, throat, raining });
    // (Those that only go, or are acted by a motion of their own: from that, goings.js.)
    if (home && kind && !told[name]) { const going = goings({ home, ground, tread, air, perched: perching({ ground, tread }) })[kind]; if (going) return (going(name, time, marks) ?? []).filter((e) => e.at >= 0 && e.at < time); }
    if (names.includes('stag_a')) all.push(...clashes({ tread }));
    if (names.includes('breaker_drums')) all.push(...music({ struck, air }));
    for (const [i, one] of names.entries()) {
        const own = SOUNDS[one] ?? told[one]; if (own) { all.push(...own(time)); continue; }
        const pan = names.length > 1 ? (i % 2 ? 0.4 : -0.4) : 0, score = SCORES[one] ?? await ownScore(one), creature = score?.creature ?? one.split('_')[0], less = names.length > 2 ? 0.6 : 1; if (score) all.push(...spoken(score, time, { air, throat }, pan, less)); if (score?.notes) all.push(...sung(score, { throat })); if (creature === 'bloom') all.push(...rustled(score, time, pan)); if (score?.lies || score?.turns) all.push(...laid(score, { ...HOW[creature], ...score.how }, time, { tread, ground, weight: THROATS[creature]?.weight ?? 0.2, pan, quieter: less })); if (creature === 'reef' && score) all.push(...waded(score, time, { air, tread }, pan));
        const path = `${home}/viewer/gone/${one}`; if (home && fs.existsSync(`${path}.json`)) {
            const raw = fs.readFileSync(`${path}.bin`), kept = { about: JSON.parse(fs.readFileSync(`${path}.json`, 'utf8')), all: new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength)) };
            if (kept.about.marks?.boughs) { all.push(...swung(kept, { air, tread }, pan)); continue; }   // (it has no feet on anything)
            if (where !== 'clouds' && where !== 'sea') all.push(...(one === 'stag_stars' ? trodden(kept, creature, () => null, ground, pan).map((e, i) => ({ ...e, graph: struck({ freq: 523.25 * [1, 1.125, 1.25, 1.5, 1.6667, 2, 2.25, 2.5][(5 * i + (i >> 2)) % 8], hard: 0.0012, modes: [[1, 1.6, 1], [2.76, 0.7, 0.4], [5.4, 0.3, 0.2], [8.9, 0.12, 0.1]] }), gain: 0.16 * e.gain, echo: 0.35 })) /* (his feet are stars) */ : trodden(kept, creature, tread, ground, pan, less))); all.push(...borne(kept, { air, struck }, { weight: THROATS[creature]?.weight ?? 0.2, pan, quieter: less }));
        }
    }
    // (Under water the top of everything is lost.)
    return all.filter((e) => e.at < time).map((e) => (where === 'sea' ? { ...e, far: Math.max(e.far ?? 0, 0.55) } : e));
}
/** kind: the viewer's way of showing it; marks: what its motion was seen to do (marks.js). */
export async function soundtrack(name, { home, where = 'plain', light, time, kind, marks, only /* 'own': without its place; 'place': without it */ }) {
    const n = Math.ceil(time * RATE), left = new Float32Array(n), right = new Float32Array(n), clips = new Map();
    const about = (light ?? 'day') === 'day' || light === 'left' || light === 'low' || light === 'tops' ? ABOUT[where] : null, visits = []; if (about) { const rnd = random([...name].reduce((h, c) => (31 * h + c.charCodeAt(0)) >>> 0, 7)); for (let t = about[1] * (0.3 + 0.5 * rnd()), i = 0; t < time - 3; t += about[1] * (0.6 + 0.8 * rnd()), i++) visits.push({ at: t, graph: { song: about[0][Math.floor(rnd() * about[0].length)], of: 1 + Math.floor(40 * rnd()) }, gain: 0.018 + 0.03 * rnd() ** 2, pan: 1.6 * rnd() - 0.8, far: 0.45 + 0.2 * rnd(), echo: 0.3 }); }
    for (const [gain, graph, length, pan] of only === 'own' ? [] : beds(where, light)) { if (graph.voice) { breezed([left, right], graph, [gain * Math.SQRT2 * Math.cos((pan + 1) * Math.PI / 4), gain * Math.SQRT2 * Math.sin((pan + 1) * Math.PI / 4)]); continue; } const a = made(graph).render({ sampleRate: RATE, seed: 5, loop: { length, crossfade: 1.5, start: 0.5 } }).getChannelData(0); tiled(left, a, 1.8 * gain * Math.SQRT2 * Math.cos((pan + 1) * Math.PI / 4)); tiled(right, a, 1.8 * gain * Math.SQRT2 * Math.sin((pan + 1) * Math.PI / 4)); }
    for (const e of only === 'place' ? visits : [...(only === 'own' ? [] : visits), ...(await heardOf(name, { home, where, time, kind, marks }))]) {
        const { at, graph, gain = 1, pan = 0, seed = 1, long = 100, echo = 0, far = 0, params } = e, k = `${seed} ${far} ${JSON.stringify(params ?? 0)} ${JSON.stringify(graph)}`; let a = clips.get(k); if (!a) { a = heard(graph, seed, params, long); if (!graph.matter) { let top = 0; for (const v of a) top = Math.max(top, Math.abs(v)); if (top > 1.2) { a = a.slice(); for (let i = 0; i < a.length; i++) a[i] *= 1.2 / top; } /* (a throat whose pitch meets its mouth's is many times louder than it was meant) */ } if (far) a = dulled(a, far); clips.set(k, a); }
        const put = (a, t, g, p) => { const q = (clamp(p, -1, 1) + 1) * Math.PI / 4, from = Math.round(t * RATE); added(left, a, from, g * Math.SQRT2 * Math.cos(q)); added(right, a, from, g * Math.SQRT2 * Math.sin(q)); };
        put(a, at, gain, pan); if (echo) { let b = dulled(a, 0.45); put(b, at + 0.31, gain * echo * 0.5, -0.7); put(b, at + 0.47, gain * echo * 0.4, 0.75); b = dulled(b, 0.6); put(b, at + 0.83, gain * echo * 0.34, 0.3); put(b, at + 1.37, gain * echo * 0.22, -0.45); }
    }
    held(left); held(right); return { rate: RATE, left, right };
}
