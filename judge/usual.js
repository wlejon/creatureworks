// What is usual: the strongest of each strangeness (judge/strange.js) in every five seconds of every kept act and gait, for one act to be set against.   -> film/motion_usual.json
//   . tools/env.sh; cpu 300 judge/usual.js $H        (tools/motion.sh runs it when there is none; run it again when many acts have changed)
import { read, strange, strongest, FROM } from "./strange.js";
const fs = require('fs'), [home] = bro.app.argv, list = (d) => fs.readdirSync(`${home}/${d}`).filter((f) => f.endsWith('.json') && !/\.(said|worm)\.json$/.test(f) && !/^fit/.test(f)).map((f) => f.slice(0, -5)), stretches = [], left = [], T0 = Date.now();
for (const act of [...list('viewer/gone'), ...list('maps/gait')]) {
    try { const M = read(home, act), many = M.loops ? 1 : Math.max(1, Math.floor(M.time / FROM)); for (let i = 0; i < many; i++) { const R = strange(M, M.loops ? 0 : i * FROM, M.loops ? M.time : Math.min(M.time, (i + 1) * FROM)); stretches.push({ act, animal: M.animal, at: i * FROM, most: strongest(R), reach: Object.fromEntries(Object.entries(R.reach).map(([k, v]) => [k, +v.toPrecision(3)])) }); } } catch (e) { left.push(`${act} (${e.message.slice(0, 60)})`); }
}
fs.writeFileSync(`${home}/film/motion_usual.json`, JSON.stringify({ stretches }));
console.log(`USUAL ${stretches.length} stretches of ${new Set(stretches.map((s) => s.act)).size} acts, ${((Date.now() - T0) / 1000).toFixed(1)} s; left out: ${left.join(', ')}`);
const by = {}; for (const s of stretches) for (const [k, v] of Object.entries(s.most)) (by[k] ??= []).push([v, s.act, s.at]);
for (const [k, l] of Object.entries(by)) { l.sort((a, b) => b[0] - a[0]); console.log(`USUAL ${k}: half have ${l[l.length >> 1][0]}, a tenth ${l[Math.floor(l.length / 10)][0]}, the most ${l.slice(0, 4).map((v) => `${v[0]} (${v[1]} ${v[2]} s)`).join(', ')}`); }
