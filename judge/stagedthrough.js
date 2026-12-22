// Which parts go through which, in an act of a creature that stages itself (judge/through.js, asked of its bare skin).  tools/through.sh
//   judge/stagedthrough.js <home> <act> [moments a second]          (what it finds is kept too, film/through/<act>.json, with `staged: true`: tools/worst.sh pictures it on its own stage)
import { skin } from './through.js'; import { stagedAct, plainBody } from './stagedact.js';
const fs = require('fs'), [home, name, often = '10'] = scriptArgs, say = (s) => console.log(`THROUGH ${name}: ${s}`), t0 = Date.now(), A = await stagedAct(name);
if (!A) say('not judged: its act is not worked out by a motion.js of its own (bake())');
else {
const T = skin(home, plainBody(A), A.parents), t1 = Date.now();
const every = Math.max(1, Math.round(A.rate / Number(often))), S = Math.floor((A.count - 1) / every) + 1, found = T.over((s) => A.at(s * every), S, (s) => s * every / A.rate, A.names), cm = (v) => (100 * v).toFixed(1);
fs.mkdirSync(`${home}/film/through`, { recursive: true }); fs.writeFileSync(`${home}/film/through/${name}.json`, JSON.stringify({ who: A.own, staged: true, tall: T.tall, found }));
for (const h of found.slice(0, 14)) say(`${h.a} in ${h.b}${h.root ? ' (its root only)' : ''}${h.hidden ? ' (hidden)' : ''} ${cm(h.deep)} cm deep over ${(1e4 * h.wide).toFixed(1)} cm2 at ${h.t.toFixed(2)} (${h.from.toFixed(2)} to ${h.to.toFixed(2)}; ${(100 * h.share).toFixed(0)}% of it all)  see ${h.t.toFixed(2)}:@${[...h.at, ...h.out].map((v) => v.toFixed(3)).join('/')}/${(5 * Math.sqrt(h.wide) + 0.15 * T.tall).toFixed(3)}`);
say(`${found.length ? `${found.length} found` : 'none'} (${S} moments, ${T.parts.length} parts; ${t1 - t0} ms to make ready, ${Date.now() - t1} ms to go through)`);
}
