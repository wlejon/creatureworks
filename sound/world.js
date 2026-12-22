// The world plays what is heard: the place's own sound (places.js), who else is about, and whatever the
// creatures in it are heard to do (heard.js), each on the place's ground, in its air: dulled with distance,
// coming back off the hills, losing its top under water. The world knows nothing of any creature, and a
// creature nothing of the world but what it is told (the ground it is on, whether it is under water).
//   soundtrack(name, { home, where, light, time, kind, marks, creature, only }) -> { rate, left, right }   (a few hundred ms: sounder.js does it on a worker)
//   heardIn(name, how) -> what is heard of act `name` (kit.js's sounds), as the world has it where it is
import { heardOf } from "./heard.js";
import { ABOUT, beds, placeOf } from "./places.js";
import { MATTER } from "../lib/sound/matter.js";
import * as voices from "./voices.js";
import "./songs.js";    // (it adds birds and splashes to MATTER: whoever is heard may be made of them)
import { random } from "../lib/sound/noise.js";
import { RATE, clamp } from "./kit.js";
export { RATE } from "./kit.js";
const TAU = 2 * Math.PI;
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
/** What is heard of act `name` where it is: under water the top of everything is lost. */
export async function heardIn(name, how) {
    const place = placeOf(how.where ?? 'plain'), all = await heardOf(name, { ...how, place });
    return place.water ? all.map((e) => ({ ...e, far: Math.max(e.far ?? 0, 0.55) })) : all;
}
/** kind: the viewer's way of showing it; marks: what its motion was seen to do (marks.js); creature: whose act it is, if its name does not say. */
export async function soundtrack(name, { home, where = 'plain', light, time, kind, marks, creature, only /* 'own': without its place; 'place': without it */ }) {
    const n = Math.ceil(time * RATE), left = new Float32Array(n), right = new Float32Array(n), clips = new Map();
    const about = (light ?? 'day') === 'day' || light === 'left' || light === 'low' || light === 'tops' ? ABOUT[where] : null, visits = []; if (about) { const rnd = random([...name].reduce((h, c) => (31 * h + c.charCodeAt(0)) >>> 0, 7)); for (let t = about[1] * (0.3 + 0.5 * rnd()), i = 0; t < time - 3; t += about[1] * (0.6 + 0.8 * rnd()), i++) visits.push({ at: t, graph: { song: about[0][Math.floor(rnd() * about[0].length)], of: 1 + Math.floor(40 * rnd()) }, gain: 0.018 + 0.03 * rnd() ** 2, pan: 1.6 * rnd() - 0.8, far: 0.45 + 0.2 * rnd(), echo: 0.3 }); }
    for (const [gain, graph, length, pan] of only === 'own' ? [] : beds(where, light)) { if (graph.voice) { breezed([left, right], graph, [gain * Math.SQRT2 * Math.cos((pan + 1) * Math.PI / 4), gain * Math.SQRT2 * Math.sin((pan + 1) * Math.PI / 4)]); continue; } const a = made(graph).render({ sampleRate: RATE, seed: 5, loop: { length, crossfade: 1.5, start: 0.5 } }).getChannelData(0); tiled(left, a, 1.8 * gain * Math.SQRT2 * Math.cos((pan + 1) * Math.PI / 4)); tiled(right, a, 1.8 * gain * Math.SQRT2 * Math.sin((pan + 1) * Math.PI / 4)); }
    for (const e of only === 'place' ? visits : [...(only === 'own' ? [] : visits), ...(await heardIn(name, { home, where, time, kind, marks, creature }))]) {
        const { at, graph, gain = 1, pan = 0, seed = 1, long = 100, echo = 0, far = 0, params } = e, k = `${seed} ${far} ${JSON.stringify(params ?? 0)} ${JSON.stringify(graph)}`; let a = clips.get(k); if (!a) { a = heard(graph, seed, params, long); if (!graph.matter) { let top = 0; for (const v of a) top = Math.max(top, Math.abs(v)); if (top > 1.2) { a = a.slice(); for (let i = 0; i < a.length; i++) a[i] *= 1.2 / top; } /* (a throat whose pitch meets its mouth's is many times louder than it was meant) */ } if (far) a = dulled(a, far); clips.set(k, a); }
        const put = (a, t, g, p) => { const q = (clamp(p, -1, 1) + 1) * Math.PI / 4, from = Math.round(t * RATE); added(left, a, from, g * Math.SQRT2 * Math.cos(q)); added(right, a, from, g * Math.SQRT2 * Math.sin(q)); };
        put(a, at, gain, pan); if (echo) { let b = dulled(a, 0.45); put(b, at + 0.31, gain * echo * 0.5, -0.7); put(b, at + 0.47, gain * echo * 0.4, 0.75); b = dulled(b, 0.6); put(b, at + 0.83, gain * echo * 0.34, 0.3); put(b, at + 1.37, gain * echo * 0.22, -0.45); }
    }
    held(left); held(right); return { rate: RATE, left, right };
}
