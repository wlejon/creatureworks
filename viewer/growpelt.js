// A worn creature's coat as its own pelt.js says it (bodies/pelt.js), grown and kept in maps/<creature>_pelt for dressed.js. No GPU, but the workshop's library:
//   . tools/env.sh; body 500 viewer/growpelt.js <creature>
import { pelt } from '../bodies/pelt.js';
import { kept } from '../bodies/kept.js';
import { HOME } from '../tools/home.js';
const fs = require('fs'), [name] = bro.app.argv, T = Date.now(), about = JSON.parse(fs.readFileSync(`${HOME}/viewer/worn/${name}.json`, 'utf8')), raw = fs.readFileSync(`${HOME}/viewer/worn/${name}.bin`), all = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength), has = {};
let from = 0; for (const [k, [kind, count]] of Object.entries(about.lists)) { has[k] = new ({ Float32Array, Uint32Array })[kind](all, from, count); from += 4 * count; }
const three = (A) => { const o = new Float32Array(A.length / 4 * 3); for (let i = 0; i < A.length / 4; i++) for (let e = 0; e < 3; e++) o[3 * i + e] = A[4 * i + e]; return o; };
// (Its skin without its eyes.)
const skin = { P: three(has.place), N: three(has.faces), I: has.triangles.filter((_, i) => !has.eye[has.triangles[i - i % 3]]), W: has.weight, B: has.bone }, names = about.bones.map(([b]) => b), { peltOf, LOOK } = await import(`../creatures/${name}/${'pelt'}.js`);
const { coat } = kept(`${name}_pelt`, [`creatures/${name}/pelt.js`, `creatures/${name}/coat.js`, 'bodies/pelt.js', `viewer/worn/${name}.json`], () => { const { say, more } = peltOf({ ...skin, names }); return { look: LOOK, coat: pelt(skin, say, { more, cards: about.hair?.strands ?? 600000 }) /* (as many as it wears) */ }; });
console.log(`PELT ${name}: ${coat.count} cards, ${((Date.now() - T) / 1000).toFixed(1)} s`);
