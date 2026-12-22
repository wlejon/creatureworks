// Which acts, as viewer/gone keeps them, have a leg that goes through the trunk (judge/inside.js): nothing is worked out again.  tools/inside.sh
//   bro-headless --no-gpu ... judge/judgeinside.js -- <home> <acts with commas> [moments a second]
import { trunk, told } from './inside.js';
const fs = require('fs'), [home, list, often = '10'] = scriptArgs, kept = new Map(), read = (p) => { const r = fs.readFileSync(p); return new Float32Array(r.buffer.slice(r.byteOffset, r.byteOffset + r.byteLength)); };
for (const name of list.split(',')) {
    const say = (s) => console.log(`INSIDE ${name}: ${s}`), who = name.split('_')[0], G = JSON.parse(fs.readFileSync(`${home}/viewer/gone/${name}.json`, 'utf8')), file = `${home}/maps/${who}_body.json`;
    if (!G.names || !fs.existsSync(file)) { say('not judged: its bones are not kept as a walker\'s are'); continue; }
    if (!kept.has(who)) { const body = JSON.parse(fs.readFileSync(file, 'utf8')); kept.set(who, { body, T: trunk(home, who, body) }); }
    const { body, T } = kept.get(who); if (!T) { say('not judged: it has no legs, or no trunk'); continue; }
    if (body.bones.some((b, i) => b.name !== G.names[i])) { say('not judged: it was worked out for another body than maps/ has now'); continue; }
    const all = read(`${home}/viewer/gone/${name}.bin`), every = Math.max(1, Math.round(G.rate / Number(often))), S = Math.floor((G.steps - 1) / every) + 1, found = T.over((s) => all.subarray(G.wide * s * every, G.wide * s * every + 16 * G.names.length), S, (s) => s * every / G.rate, G.marks?.shelled);
    for (const h of found) say(`FAIL ${told(h)}`); if (!found.length) say('passed');
}
