// What judge/fit.js can fit: each thing that makes a sound, the few numbers it is told by, how it is made of them, and which recordings it is to be known among.
//   SUBJECTS[name]: { set: 'hits' | 'scratches' | 'clips', kind (what the recordings of it are called), dials: [[path, least, most]...] by ratio, fixed: what is known already, make(numbers, seed) -> samples at SR,
//                     place: whether ours is laid over the quiet of real recordings of the same kind of take }
// Dials under `heard.` are of how it was recorded, not of the thing: they are found with it only so that the thing need not make up for them, and thrown away after.
import fs from 'node:fs';
import { GIVES, dragged, stick, struck, trodden } from '../lib/sound/struck.js';
import { FOUND } from '../lib/sound/found.js';
import { goes } from '../lib/sound/goes.js';
import { random } from '../lib/sound/noise.js';
import { fft } from './texture.js';
export const SR = 48000, ROOT = process.env.SOUND_REFS ?? 'D:/datasets/sound-refs';
export const found = () => (fs.existsSync(`${ROOT}/told/found.json`) ? JSON.parse(fs.readFileSync(`${ROOT}/told/found.json`, 'utf8')) : {});

/** What stands about gives some of it back, `much` of it, dying away by 60 dB in `gone` s: off so many rough things that no two pitches of it come back alike. (As a few whole copies of it, all of it came and went as one, and rock was heard as leaves.) */
export function given(x, much, seed, gone = 0.4) {
    let n = 1; while (n < x.length) n <<= 1;   // (what runs over the end comes in at the beginning, some 80 dB down)
 const re = new Float64Array(n), im = new Float64Array(n), r = random(7717 * seed + 3), from = Math.round(0.003 * SR), k = Math.log(1000) / gone / SR; re.set(x); for (let i = from; i < x.length; i++) im[i] = (2 * r() - 1) * Math.exp(-k * i); fft(re, im, -1);
    // (Two turned at once: one in the real part, the other in the other.)
    const a = new Float64Array(n), b = new Float64Array(n); for (let i = 0; i < n; i++) { const j = (n - i) & (n - 1), xr = (re[i] + re[j]) / 2, xi = (im[i] - im[j]) / 2, hr = (im[i] + im[j]) / 2, hi = (re[j] - re[i]) / 2; a[i] = xr * hr - xi * hi; b[i] = xr * hi + xi * hr; } fft(a, b, 1);
    const y = Float64Array.from(x), g = 0.06 * much / n; for (let i = 0; i < y.length; i++) y[i] += g * a[i]; return y;
}

const HEARD = [['heard.about', 0.01, 3], ['heard.gone', 0.12, 1.5], ['heard.held', 0.002, 0.06], ['heard.tune', 0.75, 1.35]];
const GROUND = [['firm', 2e-4, 2e-2], ['thud.0', 80, 3000], ['thud.1', 0.002, 0.08], ['thud.2', 0.01, 3], ['grains.n', 1, 400], ['grains.hz', 700, 9000], ['grains.wide', 0.15, 1.5], ['grains.turns', 0.5, 12], ['grains.over', 0.002, 0.2], ['grains.loud', 0.003, 1], ['blades.n', 1, 150], ['blades.hz', 500, 9000], ['blades.wide', 0.15, 1.5], ['blades.long', 0.004, 0.12], ['blades.over', 0.003, 0.2], ['blades.loud', 0.003, 1], ['body', 0.01, 3], ['click', 0.01, 3], ['blunt', 0.01, 2], ['grains.after', 0.01, 3], ['grains.rest', 0.02, 0.35]];
// (What a ground cannot do, whatever would sound nearer: there is nothing on bare stone to be drawn over anything, and it gives way to nothing, so the touch is short. Left free, rock was given a hundred blades, and was known by those days' recordings alone.)
const BARE = { blades: { n: 0, hz: 2000, wide: 0.5, long: 0.01, over: 0.01, loud: 0 } }, not = (D, ...drop) => D.filter(([p]) => !drop.some((d) => p.startsWith(d))), narrowed = (D, to) => D.map((d) => (to[d[0]] ? [d[0], ...to[d[0]]] : d));
const hard = narrowed(not(GROUND, 'blades'), { firm: [8e-5, 1.5e-3], 'thud.2': [0.003, 0.3] });
const hit = (dials, fixed = {}) => ({ set: 'hits', place: true, fixed, dials: [...dials, ...HEARD], make: (G, seed) => given(struck(SR, G, { rings: stick(G.heard.tune, G.heard.held), speed: 0.7 + 0.6 * ((seed * 0.618) % 1), long: 0.5 }, seed), G.heard.about, seed, G.heard.gone) });
/** A stick drawn along: there, and often back. lasts: how long a stroke is against those; early: where in it it goes fastest (1 the middle, less sooner). What the hand does is no part of the ground: it is found with it, and not kept. */
const strokes = (seed, lasts = 1, early = 1) => { const r = random(331 * seed + 9), over = lasts * (0.16 + 0.3 * r()), top = 0.35 + 0.6 * r(), back = r() < 0.6 ? 0.02 + 0.06 * r() : 9; return (t) => { const a = t - 0.05; if (a < 0) return 0; const u = a % (over + back); return u < over ? top * Math.sin(Math.PI * (u / over) ** early) ** 0.8 : 0; }; };
const DRAG = [['drag.grains', 3, 3000], ['drag.gloud', 0.003, 10], ['drag.blades', 3, 1500], ['drag.bloud', 0.003, 10], ['drag.rasp', 0.003, 3], ['drag.size', 5e-5, 1e-2], ['drag.body', 0.003, 3], ['drag.deep', 0.25, 2.5]];
const scratch = (of, less = []) => ({ set: 'scratches', place: true, needs: of, dials: [...not(DRAG, ...less), ...HEARD, ['heard.lasts', 0.15, 1.6], ['heard.early', 0.2, 1.2]], fixed: { drag: { blades: 0, bloud: 0 } }, make: (G, seed) => given(dragged(SR, G, { rings: stick(G.heard.tune, G.heard.held), speed: strokes(seed, G.heard.lasts, G.heard.early), long: 0.8 }, seed), G.heard.about, seed, G.heard.gone) });

/** One step of a person: some 75 kg, in shoes. how: struck.js's UNDER; shoe: how soft (s). */
export const step = (G, gives, seed, { how, shoe = 0.008, about = 0.1, gone = 0.4 } = {}) => given(trodden(SR, G, { mass: 6, speed: 0.4 + 0.25 * ((seed * 0.732) % 1), soft: shoe * (0.6 + 0.8 * ((seed * 0.414) % 1)), wide: 0.1, weight: 750, stand: 0.45 + 0.25 * ((seed * 0.618) % 1), gives, ...(how ? { how } : {}) }, seed), about, seed, gone);
const ON = { leaf: 'steps leaves', gravel: 'steps gravel', rock: 'steps stone', grass: 'steps grass' }, SHOD = [['heard.shoe', 0.002, 0.04], ['heard.about', 0.01, 3], ['heard.gone', 0.12, 1.5]], shod = (G, V) => ({ how: V, shoe: G.heard.shoe, about: G.heard.about, gone: G.heard.gone });

/** Feathered wings: as hard as they go, down harder than up, some beats and a pause. `heard.beat`: how often they beat, which is the bird's. */
const beating = (hz, seed) => { const r = random(631 * seed + 1), f = hz * 2 ** (0.6 * r() - 0.3), rest = r() < 0.3 ? 1.1 + 0.7 * r() : 9, p = r(); return (t) => { if (t > rest) return 0.02; const u = (t * f + p) % 1; return 0.02 + (u < 0.55 ? Math.sin(Math.PI * u / 0.55) ** 2 : 0.45 * Math.sin(Math.PI * (u - 0.55) / 0.45) ** 2); }; };
/** Something goes into water: as hard as what is left of the blow. `heard.gone`: how long that lasts (s), by what went in and how deep it was. */
const plunged = (gone, seed) => { const r = random(577 * seed + 7), at = [0.12 + 0.1 * r(), ...(r() < 0.5 ? [0.6 + 0.9 * r()] : [])]; return (t) => at.reduce((s, a, i) => s + (t < a ? 0 : (i ? 0.5 : 1) * Math.min(1, (t - a) / 0.012) * Math.exp(-(t - a) / gone)), 0.004); };
/** What goes on by itself (lib/sound/goes.js). Its bits are ticks or bubbles, as is known of it. */
const BED = [['bed.hz', 80, 4000], ['bed.up', 1, 24], ['bed.down', 1.5, 24], ['bed.deep', 0.03, 1.2], ['bed.quick', 0.3, 40], ['bed.one', 0.02, 1], ['bed.loud', 0.03, 3]], SWELL = [['swell.deep', 0.02, 1], ['swell.quick', 0.08, 4]], TICKS = [['bits.rate', 1, 2500], ['bits.hz', 600, 9000], ['bits.wide', 0.15, 1.6], ['bits.turns', 0.4, 3], ['bits.spread', 0.2, 2], ['bits.bunch', 0.02, 0.9], ['bits.loud', 0.01, 3]];
const BUBBLES = [['more.rate', 2, 2500], ['more.hz', 250, 6000], ['more.wide', 0.15, 1.3], ['more.turns', 3, 30], ['more.spread', 0.2, 1.6], ['more.loud', 0.003, 1]], BRUSHES = [['brushes.rate', 3, 900], ['brushes.hz', 800, 9000], ['brushes.wide', 0.15, 1.2], ['brushes.long', 0.008, 0.3], ['brushes.loud', 0.02, 3]], goesOn = (kind, ...dials) => ({ kind, set: 'clips', fixed: {}, dials: dials.flat(), make: (W, seed) => goes(SR, W, { long: 2 }, seed) });

export const SUBJECTS = {
    // (What is so of any sole: found on four grounds at once, whose own numbers are left as they are.)
    under: { set: 'steps', place: true, kind: 'steps', dials: [['breaks', 0.0003, 1], ['cover', 250, 12000], ['room', 0.02, 5], ...SHOD], fixed: {}, all: Object.entries(ON).map(([of, kind]) => ({ kind, make: (V, seed) => step(FOUND[of], GIVES[of], seed, shod(V, V)) })) },
    // (What a ground does under a sole that it does not under a stick: found on top of its hits, or of snow's steps, which are left as they are. The others do with what is so of any sole.)
    ...Object.fromEntries([['rock', ON.rock], ['gravel', 'steps gravel'], ['grass', 'steps grass'], ['snow', 'steps snow']].map(([of, kind]) => [`${of} trod`, { set: 'steps', place: true, kind, fixed: {}, dials: [['breaks', 0.0003, 1], ['cover', 250, 12000], ['room', 0.02, 5], ['click', 0.03, 30], ['thud', 0.03, 30], ['deep', 0.25, 2], ...SHOD], make: (V, seed) => step(found()[of], GIVES[of], seed, shod(V, V)) }])),
    wind: goesOn('wind', BED, [['bed.rises', 0.05, 3], ['bed.fine', 0.05, 1.5]], SWELL), 'wind in trees': goesOn('wind in trees', BED, SWELL, BRUSHES), rain: goesOn('rain', BED, SWELL, TICKS, BUBBLES), fire: goesOn('fire', BED, SWELL, TICKS), stream: goesOn('stream', BED, SWELL, TICKS, BUBBLES), waves: goesOn('waves', BED, SWELL, TICKS, BUBBLES),
    wings: { ...goesOn('wings', BED, BRUSHES, TICKS, [['heard.beat', 3, 14]]), make: (W, seed) => goes(SR, W, { long: 2, hard: beating(W.heard.beat, seed) }, seed) }, splash: { ...goesOn('splash', BED, TICKS, BUBBLES, [['heard.gone', 0.05, 1.2]]), make: (W, seed) => goes(SR, W, { long: 2, hard: plunged(W.heard.gone, seed) }, seed) },
    // (Snow, which nobody struck with a stick: told by its steps alone.)
    snow: { kind: 'steps snow', set: 'steps', place: true, fixed: BARE, dials: [...not(hard, 'body'), ...SHOD], make: (G, seed) => step({ ...G, body: 0 }, GIVES.snow, seed, shod(G)) },
    wood: { kind: 'wood', ...hit(hard, BARE) }, 'wood drag': { kind: 'wood', ...scratch('wood', ['drag.blades', 'drag.bloud']) },
    leaf: { kind: 'leaf', ...hit(GROUND) }, dirt: { kind: 'dirt', ...hit(GROUND) }, grass: { kind: 'grass', ...hit(GROUND) },
    gravel: { kind: 'gravel', ...hit(hard, BARE) }, rock: { kind: 'rock', ...hit(narrowed(hard, { 'grains.n': [0.5, 40] }), BARE) },
    'leaf drag': { kind: 'leaf', ...scratch('leaf') }, 'dirt drag': { kind: 'dirt', ...scratch('dirt') }, 'grass drag': { kind: 'grass', ...scratch('grass') }, 'gravel drag': { kind: 'gravel', ...scratch('gravel', ['drag.blades', 'drag.bloud']) }, 'rock drag': { kind: 'rock', ...scratch('rock', ['drag.blades', 'drag.bloud']) },
};
