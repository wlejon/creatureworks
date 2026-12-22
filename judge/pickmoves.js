// The strangest of how one creature moves, over all its kept acts, each as three moments from one place, a tenth of a second apart, for viewer/moments.js to picture.  tools/worst.sh
//   judge/pickmoves.js <home> <creature> <how many> <list.json>
// What is measured is judge/strange.js's (a joint that jolts, a foot that slides, a stutter, no fall as things fall, a thud); how strange it is, is how seldom others' acts have it as strong (film/motion_usual.json, judge/usual.js).
import { read, strange, rarer, FROM } from './strange.js';
const fs = require('fs'), [home, who, many, file] = (globalThis.scriptArgs ?? bro.app.argv), LEAST = 4 /* in a hundred stretches of others' */, SEEN = 0.1, usual = JSON.parse(fs.readFileSync(`${home}/film/motion_usual.json`, 'utf8')), all = [], say = (s) => console.log(`WORST ${s}`);
for (const f of fs.readdirSync(`${home}/viewer/gone`)) {
    if (!f.startsWith(`${who}_`) || !/^[^.]*\.json$/.test(f)) continue; const act = f.slice(0, -5); let M; try { M = read(home, act); } catch (e) { say(`(${act}: its motion is not judged: ${e.message})`); continue; }
    for (let a = 0; a < M.time - 1; a += FROM) for (const h of strange(M, a, Math.min(M.time, a + FROM)).finds) {
        const rare = rarer(usual, h, M.animal); if (rare > LEAST) continue; const s = Math.max(0, Math.min(M.n - 1, Math.round(h.t * 60))), b = h.bone < 0 ? M.names.indexOf('chest') : h.bone, k = 3 * (s * M.nb + Math.max(0, b));
        all.push({ act, t: h.t, rare, v: h.v, kind: `${act} ${h.what} ${h.part}`, at: [M.X[k], M.X[k + 1], M.X[k + 2]], wide: (h.bone < 0 || h.part === 'back' ? 2.2 : h.part === 'small' ? 0.6 : 1.1) * M.tall, says: h.says });
    }
}
all.sort((a, b) => a.rare - b.rare || b.v - a.v); const had = new Set(), list = []; let n = 0;
for (const h of all) { if (had.has(h.kind) || n >= Number(many)) continue; had.add(h.kind); n++; say(`${n}. ${h.act.slice(who.length + 1)} ${h.t.toFixed(2)}: ${h.says} (${h.rare.toFixed(1)} in 100 of others' are so)`);
    for (const u of [h.t - SEEN, h.t, h.t + SEEN]) list.push({ act: h.act, t: Math.max(0, u), seen: h.t, world: true, at: h.at, wide: h.wide, text: `${h.act.slice(who.length + 1)} ${u.toFixed(2)}${u === h.t ? `: ${h.says}` : ''}` }); }
say(`${who}: ${n} of ${all.length} strange moments`); fs.writeFileSync(file, JSON.stringify(list));
