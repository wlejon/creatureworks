// When a creature's eyes are shut, and when they look furthest aside, as life.js has it: the moments to give look.sh.
//   bro-headless --no-gpu . viewer/blinks.js -- <creature> [for how long (s)]
import { alive } from "../lib/look/life.js";
const [name, long = '20'] = bro.app.argv, f = alive(name), shut = [], aside = []; let was = 0;
for (let t = 0; t < Number(long); t += 0.01) {
    const { lid, gaze } = f(t);
    if (lid > 0.97 && was <= 0.97) shut.push(t.toFixed(2)); was = lid;
    aside.push([Math.abs(gaze[0]), t, gaze[0]]);
}
aside.sort((a, b) => b[0] - a[0]); const far = []; for (const [, t, g] of aside) { if (far.length < 4 && !far.some(([u]) => Math.abs(u - t) < 1)) far.push([t, g]); }
console.log(`BLINKS ${name}: shut at ${shut.join(', ') || 'no time'} s; looks aside at ${far.map(([t, g]) => `${t.toFixed(2)} s (${g.toFixed(2)} rad)`).join(', ')}`);
