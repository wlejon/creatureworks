// How near an act that was judged comes to the rocks about it (viewer/spires.js), wings and all:  . tools/env.sh; cpu 60 judge/pastspires.js $H <act> [half its span (m)]
const fs = require('fs'), [home, name, span = '2.42'] = bro.app.argv, read = (p) => { const r = fs.readFileSync(p); return r.buffer.slice(r.byteOffset, r.byteOffset + r.byteLength); };
const G = JSON.parse(fs.readFileSync(`${home}/viewer/gone/${name}.json`, 'utf8')), all = new Float32Array(read(`${home}/viewer/gone/${name}.bin`)), wide = G.wide, chest = G.names.indexOf('chest');
const rocks = [...fs.readFileSync(`${home}/viewer/spires.js`, 'utf8').matchAll(/\{ cx: ([-\d.]+), cz: ([-\d.]+), rx: ([-\d.]+), rz: ([-\d.]+), topY: ([-\d.]+), seed: (\d+)/g)].map((m) => m.slice(1).map(Number));
const near = rocks.map(() => [Infinity]);
for (let s = 0; s < G.steps; s++) {
    const o = s * wide + 16 * chest + 12, w = s * wide + 16 * G.names.length + G.legs, [x, y, z] = [all[o] + all[w], all[o + 1], all[o + 2] + all[w + 2]];
    for (const [k, [cx, cz, rx, rz, top]] of rocks.entries()) if (y - 1 < top) { const u = Math.max(0, (top - y + 1) / (top + 34)) ** (1 / 1.22), r = Math.max(rx, rz) * 1.2 * (1 + 1.23 * u + 0.52 * u * u), d = Math.hypot(x - cx, z - cz) - r; if (d < near[k][0]) near[k] = [d, s / G.rate, x, y, z]; }
}
for (const [k, n] of near.entries()) if (n[0] < 12) console.log(`COURSE ${n[0] < +span ? 'FAIL' : 'ok'} the rock at ${rocks[k][0]}, ${rocks[k][1]}: its middle is ${n[0].toFixed(2)} m from it at ${n[1].toFixed(2)} s (${n.slice(2).map((v) => v.toFixed(1)).join(', ')})`);
console.log(`COURSE ${name}: looked at ${G.steps} moments and ${rocks.length} rocks`);
