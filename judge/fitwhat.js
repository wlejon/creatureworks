// What judge/fit.js can fit: each thing that makes a sound, the few numbers it is told by, how it is made of them, and which recordings it is to be known among.
//   SUBJECTS[name]: { set: 'hits' | 'scratches' | 'clips', kind (what the recordings of it are called), dials: [[path, least, most]...] by ratio, fixed: what is known already, make(numbers, seed) -> samples at SR,
//                     place: whether ours is laid over the quiet of real recordings of the same kind of take }
// Dials under `heard.` are of how it was recorded, not of the thing: they are found with it only so that the thing need not make up for them, and thrown away after.
import fs from 'node:fs';
import { struck, dragged, stick } from '../lib/sound/struck.js';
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
/** A stick drawn along: there, and often back, quicker in the middle. */
const strokes = (seed) => { const r = random(331 * seed + 9), over = 0.16 + 0.3 * r(), top = 0.35 + 0.6 * r(), back = r() < 0.6 ? 0.02 + 0.06 * r() : 9; return (t) => { const a = t - 0.05; if (a < 0) return 0; const u = a % (over + back); return u < over ? top * Math.sin(Math.PI * u / over) ** 0.8 : 0; }; };
const DRAG = [['drag.grains', 3, 3000], ['drag.gloud', 0.003, 10], ['drag.blades', 3, 1500], ['drag.bloud', 0.003, 10], ['drag.rasp', 0.003, 3], ['drag.size', 5e-5, 1e-2], ['drag.body', 0.003, 3], ['drag.deep', 0.25, 2.5]];
const scratch = (of, less = []) => ({ set: 'scratches', place: true, needs: of, dials: [...not(DRAG, ...less), ...HEARD], fixed: { drag: { blades: 0, bloud: 0 } }, make: (G, seed) => given(dragged(SR, G, { rings: stick(G.heard.tune, G.heard.held), speed: strokes(seed), long: 0.8 }, seed), G.heard.about, seed, G.heard.gone) });

export const SUBJECTS = {
    leaf: { kind: 'leaf', ...hit(GROUND) }, dirt: { kind: 'dirt', ...hit(GROUND) }, grass: { kind: 'grass', ...hit(GROUND) },
    gravel: { kind: 'gravel', ...hit(hard, BARE) }, rock: { kind: 'rock', ...hit(narrowed(hard, { 'grains.n': [0.5, 40] }), BARE) },
    'leaf drag': { kind: 'leaf', ...scratch('leaf') }, 'dirt drag': { kind: 'dirt', ...scratch('dirt') }, 'grass drag': { kind: 'grass', ...scratch('grass') }, 'gravel drag': { kind: 'gravel', ...scratch('gravel', ['drag.blades', 'drag.bloud']) }, 'rock drag': { kind: 'rock', ...scratch('rock', ['drag.blades', 'drag.bloud']) },
};
