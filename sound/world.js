// The world plays what is heard: the place's own sound (places.js), who else is about, and whatever the
// creatures in it are heard to do (heard.js), each on the place's ground, in its air, from where it is.
// The world knows nothing of any creature, and a creature nothing of the world but what it is told (the
// ground it is on, whether it is under water).
//   sourcesOf(name, { home, where, light, time, kind, marks, creature }) -> all that is heard, each by itself and where it is, for whoever knows where the ear is (ear.js, viewer/heard.js):
//     { rate, long: s, real: how large it is in life against how large it is seen, metres: from how far off it is meant to be heard (in life),
//       place: { left, right }     what is all about, the same wherever one stands
//       clips: [samples...], sources: [{ clip, at: s, gain: at 1 m (in life), is: 'step', 'drawn' (a scratch), 'works' (it digs, or goes on its belly), 'voice', 'breath' or 'other', about: whether it is far off, where: [x, y, z] or rides: 'body' | 'mouth' }...]
//       path: { hz, body, mouth }  where those that ride are, [x, y, z...] at each moment, or null
//       fixed: whether all these places are the scene's own; else they are from the middle of the creature, wherever that is seen to be
//       echo: { left, right } or null: what the place gives back of a click `metres` off }
//   soundtrack(name, the same, and only) -> { rate, left, right }   the same laid into two, as it is heard from `metres` off, gone along with, or from where the scene says (motion.js's EAR): for the judges
//   heardIn(name, how) -> what is heard of act `name` (kit.js's sounds), as the world has it where it is
import { heardOf, ownSounds } from "./heard.js";
import { ABOUT, beds, placeOf } from "./places.js";
import { around, clear, given, scapeOf } from "./scape.js";
import { HERE, contactsOf, kilos } from "./touched.js"; import { whoActs } from "../acts/load.js"; import { soundOf } from "../lib/sound/heard.js"; import { surfaceOf } from "../bodies/surface.js";
import { kindOf, levelled } from "./loud.js";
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
/** Laid into two, by how far to one side it is. */
function sided([left, right], a, t, gain, pan) { const q = (clamp(pan, -1, 1) + 1) * Math.PI / 4, from = Math.round(t * RATE); added(left, a, from, gain * Math.SQRT2 * Math.cos(q)); added(right, a, from, gain * Math.SQRT2 * Math.sin(q)); }
/** Nothing over full: a blow far too loud for that turns all down, both sides alike, just before it comes (2 ms) and lets it up again after (60 ms), as an ear does. It is not cut off flat, which is another sound. */
export function held(l, r) {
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
/** What the motion.js of whoever stages act `name` says of where it is, or its sounds.js: PLACE (one of scape.js's, or by its name), WIND: { act: (t) => m/s }; and what it weighs, if it says. real: 1 for one that is `small`: however large it is seen, it is not heard from any nearer (a wing held to the ear is a motor). */
async function toldOf(name, home, creature) { const who = creature ?? whoActs(name), own = await ownSounds(who), M = home && require('fs').existsSync(`${home}/creatures/${who}/motion.js`) ? await import(`../creatures/${who}/${'motion'}.js`) : {}, S = soundOf(who), R = M.REAL ?? S.real ?? 1; return { who, PLACE: M.PLACE ?? own.PLACE, WIND: M.WIND ?? own.WIND, staged: !!M.bake, kg: M.HEAVY ?? S.heavy ?? (S.weight ? kilos(S.weight) : await asWater(who, R)), real: S.small ? 1 : R }; }
/** What a body weighs (kg) that says nothing of it: as much as water of its size, as contacts.js has it; 1 where it has none. */
async function asWater(who, R) { const S = await surfaceOf(who).catch(() => null); return (S && 1000 * R ** 3 * S.W.reduce((s, w) => s + Math.max(0, w[3]), 0)) || 1; }
/** What is heard of act `name` where it is: under water the top of everything is lost. */
export async function heardIn(name, how) {
    const place = placeOf(how.where ?? 'plain'), all = await heardOf(name, { ...how, place });
    return place.water ? all.map((e) => ({ ...e, dull: Math.max(e.far ?? 0, 0.55) })) : all;
}
/** How far off those are that are about (m), to either side as they are written: who sings in the next field, and another of its kind. */
const FIELD = 45;
/** Who else is about by day, and when (nobody, in a place of its own: nothing sings in a cave). */
function visits(name, at, light, time) {
    const all = [], about = [undefined, 'day', 'left', 'low', 'tops'].includes(light) && typeof at === 'string' ? ABOUT[at] : null; if (!about) return all; const rnd = random([...name].reduce((h, c) => (31 * h + c.charCodeAt(0)) >>> 0, 7));
    for (let t = about[1] * (0.3 + 0.5 * rnd()), i = 0; t < time - 3; t += about[1] * (0.6 + 0.8 * rnd()), i++) all.push({ at: t, graph: { song: about[0][Math.floor(rnd() * about[0].length)], of: 1 + Math.floor(40 * rnd()) }, gain: 0.018 + 0.03 * rnd() ** 2, pan: 1.6 * rnd() - 0.8, far: 0.45 + 0.2 * rnd() }); return all;
}
/** From how far off it is looked at (m, in life), where it is seen larger than it is: from some 4 m of what it is made. */
const near = (real) => (real < 0.75 ? 4 * real : HERE);
/**
 * Each sound as samples, and how loud it is HERE m off; made once where several are alike. goesOn() -> false when it is no longer wanted: it is given up then, and is null. (It is asked some forty times a second, so that who asks can be heard.)
 */
async function rendered(all, { kg, real }, wanted, far = () => 0) {
    const clips = new Map(), out = []; for (const e of all) {
        if (!await wanted()) return null; const { graph, seed = 1, long = 100, params } = e, dull = e.dull ?? e.far ?? 0, off = far(e), k = `${seed} ${dull} ${off > 15 ? Math.round(off) : 0}${JSON.stringify(params ?? 0)} ${JSON.stringify(graph)}`; let a = clips.get(k);
        if (!a) { a = heard(graph, seed, params, long); if (!graph.matter) { let top = 0; for (const v of a) top = Math.max(top, Math.abs(v)); if (top > 1.2) { a = a.slice(); for (let i = 0; i < a.length; i++) a[i] *= 1.2 / top; } /* (a throat whose pitch meets its mouth's is many times louder than it was meant) */ } if (dull) a = dulled(a, dull); if (off > 15) a = below(a, clear(off)); clips.set(k, a); }
        out.push({ e, a, gain: levelled(e, a, kg, near(real)) });
    } return out;
}
const asker = (goesOn) => { let since = -1e9; return async () => { if (!goesOn || performance.now() - since < 25) return true; await new Promise((done) => { setTimeout(done, 0); }); since = performance.now(); return goesOn(); }; };
/** What is in the place with nobody there. */
function placed(name, { where, light, time }, says) {
    const n = Math.ceil(time * RATE), out = [new Float32Array(n), new Float32Array(n)], scape = typeof says.PLACE === 'string' ? scapeOf(says.PLACE) : says.PLACE ?? scapeOf(where, light);
    for (const [gain, graph, length, pan] of beds(where, light)) { const a = made(graph).render({ sampleRate: RATE, seed: 5, loop: { length, crossfade: 1.5, start: 0.5 } }).getChannelData(0); for (const [e, side] of [Math.cos, Math.sin].entries()) tiled(out[e], a, 1.8 * gain * Math.SQRT2 * side((pan + 1) * Math.PI / 4)); }
    const air = around(scape, time, { wind: says.WIND?.[name] }); for (const e of [0, 1]) added(out[e], air[e], 0, 1); return { out, scape };
}
/** Weather that is all about, and nowhere: rain, a gust. */
const everywhere = (e) => e.about || (e.metres === undefined && e.graph.matter === 'goes' && ['rain', 'wind', 'wind in trees', 'waves'].includes(e.graph.of));

/** kind: the viewer's way of showing it; marks: what its motion was seen to do (marks.js); creature: whose act it is, if its name does not say. For whoever waits for it: placed(its place alone), as soon as that is made; goesOn: rendered()'s. */
export async function sourcesOf(name, { home, where = 'plain', light, time, kind, marks, creature, placed: early, goesOn }) {
    const wanted = asker(goesOn), says = await toldOf(name, home, creature), at = says.PLACE ?? where, R = says.real; if (!await wanted()) return null;
    const { out: [left, right], scape } = placed(name, { where, light, time }, says), base = { rate: RATE, long: time, real: R }; early?.({ ...base, place: { left: left.slice(), right: right.slice() } }); if (!await wanted()) return null;
    const own = await heardIn(name, { home, where, time, kind, marks, creature }), metres = R < 0.75 ? near(R) : own.reduce((m, e) => Math.max(m, e.metres ?? 0), 0) || HERE, all = await rendered([...visits(name, at, light, time), ...own], says, wanted); if (!all) return null;
    // Where each is. (One that stages itself is seen where its motion has it; any other may be put down elsewhere, or gone along with: its places are told from its middle.)
    const fixed = kind === 'staged' && says.staged, first = name.split('+')[0], got = kind === 'staged' || kind === 'stride' || own.some((e) => e.where) ? await contactsOf(first, creature ?? whoActs(first), soundOf(says.who), time).catch(() => null) : null, moved = got?.read[0].moved, hz = moved?.HZ, body = moved?.path, mouth = got?.read[0].mouth;
    const then = (P, t) => { const s = Math.max(0, Math.min(P.length / 3 - 1, Math.round(t * hz))); return [P[3 * s], P[3 * s + 1], P[3 * s + 2]]; }, from = (p, t) => (fixed || !body ? p : p.map((v, e) => v - then(body, t)[e]));
    const clips = [], known = new Map(), sources = []; for (const { e, a, gain } of all) {
        if (everywhere(e)) { sided([left, right], a, e.at, gain, e.pan ?? 0); continue; }
        // (Its end is left out where it can no longer be heard from close by, and all of it if it never can.)
        const loud = gain * HERE; let n = known.get(a)?.n ?? a.length; if (!known.has(a)) { while (n > 0 && Math.abs(a[n - 1]) * loud < 2e-4 * Math.min(1, R)) n--; known.set(a, { n, clip: n ? clips.length : -1 }); if (n) clips.push(a.slice(0, n)); } const { clip } = known.get(a); if (clip < 0) continue;
        const s = { clip, at: +e.at.toFixed(4), gain: loud, is: { met: 'step', drawn: e.works ? 'works' : 'drawn' }[e.graph.matter] ?? { voice: 'voice', song: 'voice', breath: 'breath' }[kindOf(e)] ?? 'other' };
        if (e.where) s.where = from(e.where, e.at); else if (e.far > 0.3) { const turn = (e.pan ?? 0) * Math.PI / 2; s.gain = gain * FIELD; s.about = true; s.where = [FIELD / R * Math.sin(turn), 3 / R, -FIELD / R * Math.cos(turn)]; }
        else { s.rides = kindOf(e) && mouth ? 'mouth' : 'body'; if (Math.abs(e.pan ?? 0) > 0.2) s.aside = 0.5 * metres * e.pan / R; } sources.push(s);
    }
    let echo = null; if (scape.space.about > 0 || scape.space.far?.length) { const long = Math.max(scape.space.about > 0 ? scape.space.gone : 0, ...(scape.space.far ?? []).map(([s]) => s + 0.05)), l = new Float32Array(Math.ceil(long * RATE)), r = l.slice(); l[0] = r[0] = 1; given(l, r, scape.space); l[0] = r[0] = 0; echo = { left: l, right: r }; }
    const less = (P) => (fixed ? P : P.map((v, i) => v - body[i])); return { ...base, metres, fixed: !!(fixed && body), place: { left, right }, clips, sources: sources.sort((p, q) => p.at - q.at), path: body && (fixed || mouth) ? { hz, body: fixed ? body : null, mouth: mouth ? less(mouth) : null } : null, echo };
}

export async function soundtrack(name, { home, where = 'plain', light, time, kind, marks, creature, only /* 'own': without its place; 'place': without it */ }) {
    const says = await toldOf(name, home, creature), n = Math.ceil(time * RATE), { out: air, scape } = placed(name, { where, light, time }, says), two = [new Float32Array(n), new Float32Array(n)], own = only === 'place' ? [] : await heardIn(name, { home, where, time, kind, marks, creature }), usual = own.find((e) => e.metres && !e.where)?.metres ?? own.find((e) => e.metres)?.metres ?? HERE;
    // (metres: how far off it is. Half as loud at twice as far, later by what sound takes to come, and without its top.)
    const off = (e) => (everywhere(e) || e.far > 0.3 ? 0 : e.metres ?? usual); for (const { e, a, gain } of await rendered([...(only === 'own' ? [] : visits(name, says.PLACE ?? where, light, time)), ...own], says, async () => true, off)) {
        let x = a; if (e.fades) { const { hz, by } = e.fades; x = a.map((v, i) => { const u = i / RATE * hz, j = Math.min(by.length - 1, Math.floor(u)); return v * (by[j] + ((by[j + 1] ?? by[j]) - by[j]) * Math.min(1, u - j)); }); }
        const m = off(e); sided(two, x, e.at + m / 343, gain * (m ? HERE / m : 1), e.pan ?? 0);
    }
    given(...two, scape.space); if (only !== 'own') for (const e of [0, 1]) added(two[e], air[e], 0, 1); held(...two); return { rate: RATE, left: two[0], right: two[1] };
}
