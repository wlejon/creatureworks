// What is worn in a box of a creature as it was made: each place there, which way it faces, whose it is, its colour. For finding out what a wrong patch of skin is.
//   cpu 60 viewer/wornat.js <home> <creature> <from: x,y,z> <to: x,y,z> [how many, 40]
const fs = require('fs'), [home, id, from, to, many = '40'] = bro.app.argv, J = JSON.parse(fs.readFileSync(`${home}/viewer/worn/${id}.json`, 'utf8')), raw = fs.readFileSync(`${home}/viewer/worn/${id}.bin`), L = {}; let at = 0;
const bytes = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength); for (const [k, [kind, n]] of Object.entries(J.lists)) { L[k] = new globalThis[kind](bytes, at, n); at += 4 * n; }
const [lo, hi] = [from, to].map((v) => v.split(',').map(Number)), in_ = []; for (let i = 0; i < J.count; i++) if ([0, 1, 2].every((a) => L.place[4 * i + a] >= lo[a] && L.place[4 * i + a] <= hi[a])) in_.push(i);
const f = (v, n = 3) => [...v].map((e) => e.toFixed(n)).join(' '), step = Math.max(1, in_.length / Number(many));
console.log(`WORNAT ${id}: ${in_.length} places there`);
for (let k = 0; k < in_.length; k += step) { const i = in_[Math.floor(k)]; console.log(`WORNAT ${f(L.place.subarray(4 * i, 4 * i + 3))} faces ${f(L.faces.subarray(4 * i, 4 * i + 3), 1)} on ${[0, 1, 2, 3].filter((e) => L.weight[4 * i + e] > 0.02).map((e) => `${J.bones[L.bone[4 * i + e]]?.[0] ?? `chain ${L.bone[4 * i + e] - J.bones.length}`} ${L.weight[4 * i + e].toFixed(2)}`).join(', ')}; colour ${f(L.colors.subarray(4 * i, 4 * i + 3), 2)}`); }
