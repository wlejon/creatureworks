// The world plays what is heard: the place's own sound (places.js), who else is about, and whatever the
// creatures in it are heard to do (heard.js), each on the place's ground, in its air: dulled with distance,
// coming back off the hills, losing its top under water. The world knows nothing of any creature, and a
// creature nothing of the world but what it is told (the ground it is on, whether it is under water).
//   soundtrack(name, { home, where, light, time, kind, marks, creature, only }) -> { rate, left, right }   (a second or two, and several the first time in a run: viewer/sounder.js does it on a worker, and keeps it)
//   heardIn(name, how) -> what is heard of act `name` (kit.js's sounds), as the world has it where it is
import { heardOf, ownSounds } from "./heard.js";
import { ABOUT, beds, placeOf } from "./places.js";
import { around, clear, given, scapeOf } from "./scape.js";
import { HERE } from "./touched.js"; import { whoActs } from "../acts/load.js";
import { MATTER } from "../lib/sound/matter.js";
import * as voices from "./voices.js";
import "./songs.js";    // (it adds birds to MATTER: whoever is heard may be made of them)
import { random } from "../lib/sound/noise.js";
import { RATE, clamp } from "./kit.js";
export { RATE } from "./kit.js";
const TAU = 2 * Math.PI;
/** Low-passes a clip, as the air does to what is far off: `far` 0 near .. 1 a mile. */
function dulled(a, far) { const k = 1 - Math.exp(-TAU * (9000 * (1 - far) ** 2 + 350) / RATE), out = new Float32Array(a.length); let y = 0, z = 0; for (let i = 0; i < a.length; i++) { y += k * (a[i] - y); z += k * (y - z); out[i] = z; } return out; }
function added(to, a, from, gain) { const n = Math.min(a.length, to.length - from); for (let i = Math.max(0, -from); i < n; i++) to[from + i] += gain * a[i]; }
function tiled(to, a, gain) { const n = a.length; for (let i = 0, j = 0; i < to.length; i++) { to[i] += gain * a[j]; if (++j === n) j = 0; } }
/** Nothing over full: a blow far too loud for that turns all down, both sides alike, just before it comes (2 ms) and lets it up again after (60 ms), as an ear does. It is not cut off flat, which is another sound. */
function held(l, r) {
    const TOP = 0.9, n = l.length, down = new Float32Array(n), on = Math.exp(-1 / (0.002 * RATE)), off = Math.exp(-1 / (0.06 * RATE)); let any = false;
    for (let i = 0; i < n; i++) { const m = Math.max(Math.abs(l[i]), Math.abs(r[i])); if (m > TOP) { down[i] = Math.log(m / TOP); any = true; } } if (!any) return;
    for (let i = 1; i < n; i++) down[i] = Math.max(down[i], off * down[i - 1]); for (let i = n - 2; i >= 0; i--) down[i] = Math.max(down[i], on * down[i + 1]);
    for (let i = 0; i < n; i++) if (down[i] > 1e-4) { const g = Math.exp(-down[i]); l[i] *= g; r[i] *= g; }
}
const MADE = new Map(), made = (graph) => { const k = JSON.stringify(graph); return MADE.get(k) ?? MADE.set(k, new SynthGraph(graph)).get(k); };
/** A sound by itself: a graph's, something touched (matter.js), or a voice's song ({ song, of }). */
const heard = (graph, seed, params, long) => (graph.matter ? MATTER[graph.matter](RATE, graph, seed) : graph.song ? voices.song(RATE, graph.song, graph.of) : made(graph).render({ sampleRate: RATE, seed, params, maxDuration: long }).getChannelData(0));
/** Only what of it is under `hz`. */
function below(a, hz) { const k = 1 - Math.exp(-TAU * hz / RATE), out = new Float32Array(a.length); let y = 0; for (let i = 0; i < a.length; i++) { y += k * (a[i] - y); out[i] = y; } return out; }
/** What the motion.js of whoever stages act `name` says of where it is, or its sounds.js: PLACE (one of scape.js's, or by its name), WIND: { act: (t) => m/s }. */
async function toldOf(name, home, creature) { const who = creature ?? whoActs(name), own = await ownSounds(who), M = home && require('fs').existsSync(`${home}/creatures/${who}/motion.js`) ? await import(`../creatures/${who}/${'motion'}.js`) : {}; return { PLACE: M.PLACE ?? own.PLACE, WIND: M.WIND ?? own.WIND }; }
/** What is heard of act `name` where it is: under water the top of everything is lost. */
export async function heardIn(name, how) {
    const place = placeOf(how.where ?? 'plain'), all = await heardOf(name, { ...how, place });
    return place.water ? all.map((e) => ({ ...e, far: Math.max(e.far ?? 0, 0.55) })) : all;
}
/**
 * kind: the viewer's way of showing it; marks: what its motion was seen to do (marks.js); creature: whose act it is, if its name does not say.
 * For whoever waits for it: placed(its place alone), called as soon as that is made; goesOn() -> false when it is no longer wanted: it is given up then, and is null. (It is asked some forty times a second, so that who asks can be heard.)
 */
export async function soundtrack(name, { home, where = 'plain', light, time, kind, marks, creature, only /* 'own': without its place; 'place': without it */, placed, goesOn }) {
    const n = Math.ceil(time * RATE), left = new Float32Array(n), right = new Float32Array(n), clips = new Map();
    const says = await toldOf(name, home, creature), at = says.PLACE ?? where;   // (a place of its own has nobody about but whom it says: nothing sings in a cave)
    const about = (light ?? 'day') === 'day' || light === 'left' || light === 'low' || light === 'tops' ? (typeof at === 'string' ? ABOUT[at] : null) : null, visits = []; if (about) { const rnd = random([...name].reduce((h, c) => (31 * h + c.charCodeAt(0)) >>> 0, 7)); for (let t = about[1] * (0.3 + 0.5 * rnd()), i = 0; t < time - 3; t += about[1] * (0.6 + 0.8 * rnd()), i++) visits.push({ at: t, graph: { song: about[0][Math.floor(rnd() * about[0].length)], of: 1 + Math.floor(40 * rnd()) }, gain: 0.018 + 0.03 * rnd() ** 2, pan: 1.6 * rnd() - 0.8, far: 0.45 + 0.2 * rnd() }); }
    const scape = typeof says.PLACE === 'string' ? scapeOf(says.PLACE) : says.PLACE ?? scapeOf(where, light), wind = says.WIND?.[name];
    for (const [gain, graph, length, pan] of only === 'own' ? [] : beds(where, light)) { const a = made(graph).render({ sampleRate: RATE, seed: 5, loop: { length, crossfade: 1.5, start: 0.5 } }).getChannelData(0); tiled(left, a, 1.8 * gain * Math.SQRT2 * Math.cos((pan + 1) * Math.PI / 4)); tiled(right, a, 1.8 * gain * Math.SQRT2 * Math.sin((pan + 1) * Math.PI / 4)); }
    let since = -1e9; const wanted = async () => { if (!goesOn || performance.now() - since < 25) return true; await new Promise((done) => { setTimeout(done, 0); }); since = performance.now(); return goesOn(); }; if (!await wanted()) return null;
    const air = only === 'own' ? null : around(scape, time, { wind }); if (placed && air) { const [l, r] = [left, right].map((a, e) => { const o = a.slice(); added(o, air[e], 0, 1); return o; }); held(l, r); placed({ rate: RATE, left: l, right: r }); }
    if (!await wanted()) return null;
    for (const e of only === 'place' ? visits : [...(only === 'own' ? [] : visits), ...(await heardIn(name, { home, where, time, kind, marks, creature }))]) {
        // (metres: how far off it is. Half as loud at twice as far, later by what sound takes to come, and without its top.)
        if (!await wanted()) return null; const { graph, pan = 0, seed = 1, long = 100, far = 0, metres = 0, params } = e, at = e.at + metres / 343, gain = (e.gain ?? 1) * (metres ? HERE / metres : 1), k = `${seed} ${far} ${metres > 15 ? Math.round(metres) : 0}${JSON.stringify(params ?? 0)} ${JSON.stringify(graph)}`; let a = clips.get(k); if (!a) { a = heard(graph, seed, params, long); if (!graph.matter) { let top = 0; for (const v of a) top = Math.max(top, Math.abs(v)); if (top > 1.2) { a = a.slice(); for (let i = 0; i < a.length; i++) a[i] *= 1.2 / top; } /* (a throat whose pitch meets its mouth's is many times louder than it was meant) */ } if (far) a = dulled(a, far); if (metres > 15) a = below(a, clear(metres)); clips.set(k, a); }
        const put = (a, t, g, p) => { const q = (clamp(p, -1, 1) + 1) * Math.PI / 4, from = Math.round(t * RATE); added(left, a, from, g * Math.SQRT2 * Math.cos(q)); added(right, a, from, g * Math.SQRT2 * Math.sin(q)); };
        if (e.fades) { const { hz, by } = e.fades; a = a.map((v, i) => { const x = i / RATE * hz, j = Math.min(by.length - 1, Math.floor(x)); return v * (by[j] + ((by[j + 1] ?? by[j]) - by[j]) * Math.min(1, x - j)); }); }
        put(a, at, gain, pan);
    }
    given(left, right, scape.space); if (air) { added(left, air[0], 0, 1); added(right, air[1], 0, 1); }
    held(left, right); return { rate: RATE, left, right };
}
