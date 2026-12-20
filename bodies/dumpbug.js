// A hard-shelled animal's bones, legs and places, for judge/go.js.   bro-headless --no-gpu <app> bodies/dumpbug.js -- <out.json> <creature>
import { BUG } from "./bugs.js";
const fs = require('fs'), [out, creature] = bro.app.argv, { bones, legs, positions: P, bone } = BUG[creature](), n = P.length / 3, EVERY = 5, x = [], y = [], z = [], w = [], b = [];
for (let i = 0; i < n; i += EVERY) { x.push(P[3 * i]); y.push(P[3 * i + 1]); z.push(P[3 * i + 2]); w.push(1, 0, 0, 0); b.push(bone[i], 0, 0, 0); }
fs.writeFileSync(out, JSON.stringify({ bones, legs, x, y, z, w, b }));
console.log(`DUMP ${n} vertices, ${bones.length} bones, ${legs.length} legs`);
