// Which parts go through which, in acts as viewer/gone keeps them (judge/through.js): nothing is worked out again.  tools/through.sh
//   judge/judgethrough.js <home> <acts with commas> [moments a second]          (what it finds is kept too, film/through/<act>.json, for tools/worst.sh to picture)
import { skin } from './through.js';
const fs = require('fs'), [home, list, often = '10'] = (globalThis.scriptArgs ?? bro.app.argv), kept = new Map(), read = (p) => { const r = fs.readFileSync(p); return new Float32Array(r.buffer.slice(r.byteOffset, r.byteOffset + r.byteLength)); };
fs.mkdirSync(`${home}/film/through`, { recursive: true });
for (const name of list.split(',')) {
    const say = (s) => console.log(`THROUGH ${name}: ${s}`), who = name.split('_')[0], G = JSON.parse(fs.readFileSync(`${home}/viewer/gone/${name}.json`, 'utf8')), t0 = Date.now();
    if (!G.names || !fs.existsSync(`${home}/viewer/worn/${who}.json`)) { say('not judged: its bones, or its skin, are not kept'); continue; }
    if (!kept.has(who)) { const file = `${home}/maps/${who}_body.json`, body = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null; kept.set(who, skin(home, who, body ? Object.fromEntries(body.bones.map((b) => [b.name, body.bones[b.parent]?.name])) : {})); }
    const T = kept.get(who), all = read(`${home}/viewer/gone/${name}.bin`), every = Math.max(1, Math.round(G.rate / Number(often))), S = Math.floor((G.steps - 1) / every) + 1, t1 = Date.now();
    const found = T.over((s) => all.subarray(G.wide * s * every, G.wide * s * every + 16 * G.names.length), S, (s) => s * every / G.rate, G.names).filter((h) => !(G.marks?.shelled && (h.a === 'trunk' || h.b === 'trunk'))) /* (one that draws itself in under its dome is meant to be in there) */, cm = (v) => (100 * v).toFixed(1);
    fs.writeFileSync(`${home}/film/through/${name}.json`, JSON.stringify({ who, tall: T.tall, found }));
    for (const h of found) say(`${h.a} in ${h.b}${h.root ? (/^ear/.test(h.a) ? ' (its root only)' : ' (in its throat, out of sight)') : ''}${h.hidden ? ' (hidden)' : ''}${h.open ? ` (${(1e4 * h.open).toFixed(0)} cm2 of it in sight)` : ''} ${cm(h.deep)} cm deep over ${(1e4 * h.wide).toFixed(0)} cm2 at ${h.t.toFixed(2)} (${h.from.toFixed(2)} to ${h.to.toFixed(2)}; ${(100 * h.share).toFixed(0)}% of it all)  see @${h.bone}:${h.spot.map((v) => v.toFixed(3)).join(',')}`);
    say(`${found.length ? `${found.length} found` : 'none'} (${S} moments; ${t1 - t0} ms to make ready, ${Date.now() - t1} ms to go through)`);
}
