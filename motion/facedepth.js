// How far forward the front of one that stands up is, across and up its face, as it was made (cm): what to lay a hand on (uprights.js's `at`, in: 'head').
//   bro-headless --no-gpu --grant files tests/_smoke_app motion/facedepth.js -- <home> <creature> [from y] [to y] [step (m)]
import { deep, solid } from "./solid.js";
const fs = require('fs'), [home, name, from = 1.75, to = 2.3, step = 0.05] = bro.app.argv, read = (k) => JSON.parse(fs.readFileSync(`${home}/maps/${name}_${k}.json`, 'utf8')), body = read('body'), S = solid(read('solid'));
const M = body.bones.map(() => [1, 0, 0, 0, 1, 0, 0, 0, 1]), J = body.bones.map((b) => b.at), parts = S.of((b) => /^(head|nose1?|jaw|neck0)$/.test(b)).map((p) => S.put(p, M, J)), inside = (x, y, z) => parts.some((o) => deep(o, x, y, z, 0.001)), xs = [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3];
console.log(`COURSE   y \\ x ${xs.map((x) => x.toFixed(2).padStart(5)).join(' ')}`);
for (let y = Number(to); y >= Number(from) - 1e-6; y -= Number(step)) console.log(`COURSE   ${y.toFixed(2)}  ${xs.map((x) => { for (let z = 0.8; z > -0.2; z -= 0.005) if (inside(x, y, z)) return (100 * z).toFixed(0).padStart(5); return '    -'; }).join(' ')}`);
