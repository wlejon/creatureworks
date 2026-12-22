// Which parts go through which in the acts of a bird of bodies/birds.js: a claw in its belly, its bill in its breast (judge/through.js, asked of its bare skin; its wings are left out: judge/birdact.js says why).  tools/through.sh
//   judge/birdthrough.js <home> <bird> [moments a second]          (what it finds is kept too, film/through/<act>.json: tools/worst.sh pictures it)
import { skin } from './through.js'; import { birdAct, birdActs, birdBody } from './birdact.js';
const fs = require('fs'), [home, who, often = '10'] = scriptArgs.filter((a) => !a.endsWith('.js')), cm = (v) => (100 * v).toFixed(1); let made, T; fs.mkdirSync(`${home}/film/through`, { recursive: true });
const acts = birdActs(who); if (!acts.length) console.log(`THROUGH ${who}: not judged: no bird of bodies/birds.js with an act of trip, perch or soar`);
for (const name of acts) {
    const say = (s) => console.log(`THROUGH ${name}: ${s}`), t0 = Date.now(), A = birdAct(name, made); made = A.made; T ??= skin(home, birdBody(A), Object.fromEntries(A.names.map((n, i) => [A.joined[i], A.joined[A.names.indexOf(A.parents[n])]]))); const t1 = Date.now(), hz = Math.max(Number(often), 12 / A.time), S = Math.max(2, Math.floor(A.time * hz));
    const found = T.over((s) => A.at(s / hz), S, (s) => s / hz, A.joined); fs.writeFileSync(`${home}/film/through/${name}.json`, JSON.stringify({ who, tall: T.tall, found }));
    for (const h of found) say(`${h.a} in ${h.b}${h.root ? ' (its root only)' : ''}${h.hidden ? ' (hidden)' : ''} ${cm(h.deep)} cm deep over ${(1e4 * h.wide).toFixed(1)} cm2 at ${h.t.toFixed(2)} (${h.from.toFixed(2)} to ${h.to.toFixed(2)}; ${(100 * h.share).toFixed(0)}% of it all)`);
    say(`${found.length ? `${found.length} found` : 'none'} (${S} moments, ${T.parts.length} parts; ${t1 - t0} ms to make ready, ${Date.now() - t1} ms to go through)`);
}
