// The sound of every act that has been kept, each once: which are silent, which are too loud, which click.
//   bro-headless --no-gpu --grant files tests/_smoke_app judge/workheard.js -- <home> [which: i of n]
import { soundtrack, heardOf, RATE } from "../sound/sounds.js";
const fs = require('fs'), [home, i = '0', n = '1'] = bro.app.argv, kept = fs.readdirSync(`${home}/viewer/gone`).filter((f) => f.endsWith('.json') && !f.includes('.said') && !f.startsWith('pips_')).map((f) => f.slice(0, -5)).filter((_, k) => k % Number(n) === Number(i));
async function one(name) {
    const { time } = JSON.parse(fs.readFileSync(`${home}/viewer/gone/${name}.json`, 'utf8')); if (!(time > 0)) return;
    const where = /^(reef)/.test(name) ? 'sea' : /^drifter/.test(name) ? 'clouds' : /^(giant|isle)/.test(name) ? 'wood' : /^(hind|stag|twain|scold|hunter)/.test(name) ? 'fen' : 'plain', those = await heardOf(name, { home, where, time }), S = await soundtrack(name, { home, where, light: 'day', time }), m = new Float32Array(S.left.length); let peak = 0, hard = 0;
    for (let k = 0; k < m.length; k++) { m[k] = 0.5 * (S.left[k] + S.right[k]); const a = Math.max(Math.abs(S.left[k]), Math.abs(S.right[k])); if (!(a < 9)) { console.log(`COURSE ${name}: FAIL not a number`); return; } if (a > peak) peak = a; if (a > 0.9) hard++; }
    let s = 0; for (const v of m) s += v * v; const q = bro.ear.quality(m, { sampleRate: RATE }); console.log(`COURSE ${name}: ${those.length} sounds, peak ${peak.toFixed(2)}, ${(10 * Math.log10(s / m.length + 1e-12)).toFixed(0)} dB, bent down ${(1000 * hard / m.length).toFixed(1)} per mille; ${q.text}`);
}
for (const name of kept) try { await one(name); } catch (e) { console.log(`COURSE ${name}: FAIL ${e.message}`); }
