// What tools/moments.sh is asked for, as a list for viewer/moments.js:  judge/momentlist.js <home> <list.json> <act:t,t,t>... [@bone:x,y,z,wide]
const fs = require('fs'), [home, file, ...asked] = (globalThis.scriptArgs ?? bro.app.argv), place = asked.find((a) => a.startsWith('@')), list = [];
for (const a of asked) {
    if (a.startsWith('@')) continue; const [act, times] = a.split(':'), about = `${home}/viewer/gone/${act}`; if (!fs.existsSync(`${about}.json`)) { console.log(`MOMENTS FAIL: ${act} is not kept in viewer/gone`); continue; }
    const G = JSON.parse(fs.readFileSync(`${about}.json`, 'utf8')), each = times ? times.split(',').map(Number) : Array.from({ length: 8 }, (_, i) => (i + 0.5) / 8 * G.time); let on = null;
    if (place) {
        const [bone, spot] = place.slice(1).split(':'), [x, y, z, wide = 0.4] = spot.split(',').map(Number), b = G.names.indexOf(bone), rest = JSON.parse(fs.readFileSync(`${home}/viewer/worn/${act.split('_')[0]}.json`, 'utf8')).bones[b][1]; if (b < 0) { console.log(`MOMENTS FAIL: ${act} has no bone ${bone}: ${G.names.join(' ')}`); continue; }
        const r = fs.readFileSync(`${about}.bin`), all = new Float32Array(r.buffer.slice(r.byteOffset, r.byteOffset + r.byteLength)), q = [x - rest[0], y - rest[1], z - rest[2]]; on = (t) => { const o = G.wide * Math.min(G.steps - 1, Math.round(t * G.rate)) + 16 * b; return { at: [0, 1, 2].map((e) => all[o + e] * q[0] + all[o + 4 + e] * q[1] + all[o + 8 + e] * q[2] + all[o + 12 + e]), out: [0, 1, 2].map((e) => Math.sign(x || 1) * all[o + e] + 0.6 * all[o + 8 + e]), wide }; };
    }
    for (const t of each) list.push({ act, t, ...(on ? on(t) : {}) });
}
fs.writeFileSync(file, JSON.stringify(list));
