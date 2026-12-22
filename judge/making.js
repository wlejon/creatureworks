// How long a creature takes to be made, before the first picture of it, and in what; and a number for all that it is made of (its hairs, one by one), by which two ways of making it can be held against each other.
//   bro-headless viewer/bare judge/making.js -- <home> <creature, or an act as it is kept: stag, twain_wades>...     (tools/making.sh)
// (What the engine is asked for is timed call by call; the rest of it is its own code's: strands.js, lids.js, furred.js.)
import { furred } from "../lib/look/furred.js";
import { gone } from "../viewer/gone.js";
const fs = require('fs'), [home, ...names] = scriptArgs, scene = document.querySelector('canvas').getContext('scene'), spent = new Map(), now = () => Date.now() /* (performance.now() is the engine's own clock, which stands still here) */;
let inside = 0, sum = 0, counted = 0, hashing = 0;
/** All of a list's bits, into one number. */
function hashed(a) { const w = new Uint32Array(a.buffer, a.byteOffset, a.byteLength >> 2); let h = 2166136261; for (let i = 0; i < w.length; i++) h = Math.imul(h ^ w[i], 16777619); return h >>> 0; }
const seen = (...lists) => { const t = now(); for (const a of lists) if (ArrayBuffer.isView(a)) { sum = Math.imul(sum ^ hashed(a), 16777619) >>> 0; counted++; } hashing += now() - t; };
function timed(of, name, looks) { const real = of[name]; of[name] = function (...args) { looks?.(args); const t = now(); inside++; try { return real.apply(this, args); } finally { inside--; if (!inside) { const e = spent.get(name) ?? { ms: 0, calls: 0 }; e.ms += now() - t; e.calls++; spent.set(name, e); } } }; }
timed(fs, 'readFileSync'); timed(JSON, 'parse'); timed(bro.kernel, 'compile'); timed(bro.kernel, 'createBuffer', ([a]) => seen(a)); timed(scene, 'createMesh'); timed(scene, 'createSkinnedMesh');
{ const Real = globalThis.Mesh; globalThis.Mesh = function (o) { seen(...Object.values(o)); const t = now(), m = new Real(o), e = spent.get('Mesh') ?? { ms: 0, calls: 0 }; e.ms += now() - t; e.calls++; spent.set('Mesh', e); return m; }; }
function make(name) {
    spent.clear(); sum = 0; counted = 0; hashing = 0; const t = now(), it = name.includes('_') && fs.existsSync(`${home}/viewer/gone/${name}.json`) ? gone(scene, home, name) : furred(scene, `${home}/viewer/worn`, name), all = now() - t - hashing; it.destroy();
    let rest = all; const told = [...spent].map(([k, e]) => { rest -= e.ms; return [k, e]; }).sort((a, b) => b[1].ms - a[1].ms).filter(([, e]) => e.ms > 20).map(([k, e]) => `${k} ${e.ms.toFixed(0)} (${e.calls})`);
    console.log(`MAKING ${name}: ${all.toFixed(0)} ms: its own code ${rest.toFixed(0)}, ${told.join(', ')}; ${it.strands ?? '?'} strands; ${counted} lists, ${sum.toString(16)}`);
}
for (const name of names) make(name);
