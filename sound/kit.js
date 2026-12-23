// What every sound is made of: a few kinds of SynthGraph, each told how it goes over its own time. What a
// creature is heard to do is a list of these, each `{ at (s), graph, gain, pan (-1 its left .. 1), seed, long,
// echo (how much comes back off the hills), far (how much of its top is lost on the way) }`; the world
// (world.js) plays them where it is.
import { GROUNDS } from "../lib/sound/matter.js";
export const RATE = 48000;
/** Keys [t, value, over (s it takes)], or plain [t, value] points in straight lines, as a track. */
export const track = (keys) => { const out = []; let v = keys[0][1]; for (const [t, to, over] of keys) { if (over === undefined) { out.push({ time: Math.max(0, t), value: to }); v = to; continue; } for (let i = 0; i <= 8; i++) { const u = i / 8; out.push({ time: Math.max(0, t + over * u), value: v + (to - v) * u * u * (3 - 2 * u) }); } v = to; } const kept = []; for (const f of out) if (!kept.length || f.time > kept[kept.length - 1].time + 1e-5) kept.push(f); return { type: 'track', frames: kept }; };
/** What each graph made here is, 'voice' or 'breath': how loud those are goes by whose they are (loud.js). */
export const KIND = new WeakMap(), as = (kind, graph) => { KIND.set(graph, kind); return graph; };
/** A throat: `f` its pitch, `a` how loud, over `long` s. The rest as the engine's `voice` has it. */
export const throat = ({ long, f, a, f1, f2, rough, ...v }) => as('voice', { nodes: { f: track(f), a: track(a), ...(f1 ? { one: track(f1) } : {}), ...(f2 ? { two: track(f2) } : {}), ...(rough ? { rough: track(rough) } : {}), v: { type: 'voice', freq: 'f', gain: 'a', ...(f1 ? { f1: 'one' } : {}), ...(f2 ? { f2: 'two' } : {}), ...(rough ? { sub: 'rough' } : {}), ...v } }, output: 'v', duration: long });
/** Air: noise through one band, whose middle and loudness go as told. */
export const air = ({ long, f, a, q = 0.8, color = 'pink', mode = 'bandpass' }) => as('breath', { nodes: { f: track(f), a: track(a), n: { type: 'noise', color }, b: { type: 'filter', mode, input: 'n', cutoff: 'f', q, gain: 'a' } }, output: 'b', duration: long });
/** A whistle, a chirp: a pure tone and a little of its octave. */
export const pipe = ({ long, f, a, second = 0.18, air: hiss = 0 }) => as('voice', { nodes: { f: track(f), a: track(a), g: { type: 'mul', a: 'f', b: 2 }, s: { type: 'osc', wave: 'sine', freq: 'f' }, o: { type: 'osc', wave: 'sine', freq: 'g', gain: second }, n: { type: 'noise', color: 'white', gain: hiss }, h: { type: 'filter', mode: 'bandpass', input: 'n', cutoff: 'f', q: 4 }, m: { type: 'mix', inputs: ['s', 'o', 'h'], gain: 'a' } }, output: 'm', duration: long });
/** Something struck: its notes, how long each rings. */
export const struck = ({ freq, modes, hard = 0.002, color = 'white' }) => ({ nodes: { e: { type: 'env', attack: 0.0004, decay: hard, sustain: 0, release: 0.002 }, n: { type: 'noise', color, gain: 'e' }, r: { type: 'resonator', input: 'n', freq, modes: modes.map(([ratio, decay, gain]) => ({ ratio, decay, gain })) } }, output: 'r', duration: Math.max(...modes.map((m) => m[1])) * 1.1 });
/** Something comes down on a ground: `weight` 0 a mouse .. 1 a hill; on one of matter.js's GROUNDS (a creature is given the one it is on: what is under it is the world's); how.hard: 0.3 set down .. 1.5 stamped; how.long: how long it stands there; how.foot: what comes down. */
export const tread = (weight, ground = 'earth', how = {}) => { if (!GROUNDS[ground]) throw new Error(`no such ground: ${ground}`); return { matter: 'footfall', weight, ground, ...how }; };
/** A bubble's note: it bends up (or down) as it closes. */
export const bloop = (long, from, to) => ({ ...pipe({ long, f: [[0, from], [0.02, to, 0.75 * long]], a: [[0, 0], [0.002, 1, 0.012], [0.2 * long, 0, 0.75 * long]], second: 0.08 }) });
/** Air swept past: a breath of noise sliding from one Hz to another. */
export const swish = (long, from, to, color = 'pink', q = 0.7) => air({ long, f: [[0, from], [0.01, to, 0.8 * long]], a: [[0, 0], [0.01, 1, 0.3 * long], [0.35 * long, 0, 0.6 * long]], color, q });
export const MAKERS = { air, bloop, pipe, struck, swish, throat, tread, track };
/** (Spread evenly, never twice alike: the i-th of them, 0..1.) */
export const some = (i, k = 0.618) => (0.37 + k * i) % 1;
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
