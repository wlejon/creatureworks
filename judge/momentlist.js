// What tools/moments.sh is asked for, as a list for viewer/moments.js:  judge/momentlist.js <home> <list.json> <act:t,t,t>... [@bone[:[x,y,z,]wide]]
// (An act that viewer/gone keeps, or a bird's, eagle_trip, which is worked out.)
import { birdActs, birdAct } from './birdact.js';
const fs = require('fs'), [home, file, ...asked] = (globalThis.scriptArgs ?? bro.app.argv), place = asked.find((a) => a.startsWith('@')), list = [];
/** An act, kept or worked out: how long it is, its bones' names, where one is at rest, and at(t, b) -> how that one is turned and carried then, 16 numbers. */
const act_ = (act) => {
    const about = `${home}/viewer/gone/${act}`, who = act.split('_')[0];
    if (!fs.existsSync(`${about}.json`)) { if (birdActs(who).includes(act)) { const A = birdAct(act); return { time: A.time, names: A.names, rest: A.rest, at: (t, b) => A.at(t).slice(16 * b, 16 * b + 16) }; } return null; }
    const G = JSON.parse(fs.readFileSync(`${about}.json`, 'utf8')); let all, bones;
    return { time: G.time, names: G.names, rest: (b) => (bones ??= JSON.parse(fs.readFileSync(`${home}/viewer/worn/${who}.json`, 'utf8')).bones)[b][1],
        at: (t, b) => { if (!all) { const r = fs.readFileSync(`${about}.bin`); all = new Float32Array(r.buffer.slice(r.byteOffset, r.byteOffset + r.byteLength)); } const o = G.wide * Math.min(G.steps - 1, Math.round(t * G.rate)) + 16 * b; return all.slice(o, o + 16); } };
};
for (const a of asked) {
    if (a.startsWith('@')) continue; const [act, times] = a.split(':'), A = act_(act); if (!A) { const its = birdActs(act.split('_')[0]); console.log(`MOMENTS FAIL: ${act} is not kept in viewer/gone${its.length ? `, and is none of ${its.join(', ')}` : ''}`); continue; }
    const each = times ? times.split(',').map(Number) : Array.from({ length: 8 }, (_, i) => (i + 0.5) / 8 * A.time); let on = null;
    if (place) {
        const [bone, spot = ''] = place.slice(1).split(':'), b = A.names.indexOf(bone); if (b < 0) { console.log(`MOMENTS FAIL: ${act} has no bone ${bone}: ${A.names.join(' ')}`); continue; }
        const rest = A.rest(b), given = spot === '' ? [] : spot.split(',').map(Number), [x, y, z] = given.length < 3 ? rest : given, wide = (given.length < 3 ? given[0] : given[3]) ?? 0.4, q = [x - rest[0], y - rest[1], z - rest[2]]; on = (t) => { const M = A.at(t, b); return { at: [0, 1, 2].map((e) => M[e] * q[0] + M[4 + e] * q[1] + M[8 + e] * q[2] + M[12 + e]), out: [0, 1, 2].map((e) => Math.sign(x || 1) * M[e] + 0.6 * M[8 + e]), wide }; };
    }
    for (const t of each) list.push({ act, t, ...(on ? on(t) : {}) });
}
fs.writeFileSync(file, JSON.stringify(list));
