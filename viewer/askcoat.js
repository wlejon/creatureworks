// What colour and how long a hair a worn skin has nearest given places, as it was made and as it is kept:  -- glider <x,y,z> ...
import { HOME } from "../tools/home.js";
import { GLIDER_COAT } from "../creatures/glider/coat.js";
const fs = require('fs'), [name, ...places] = bro.app.argv, has = {}, raw = fs.readFileSync(`${HOME}/viewer/worn/${name}.bin`), all = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength); let from = 0;
for (const [k, [kind, count]] of Object.entries(JSON.parse(fs.readFileSync(`${HOME}/viewer/worn/${name}.json`, 'utf8')).lists)) { has[k] = new ({ Float32Array, Uint32Array })[kind](all, from, count); from += 4 * count; }
const n = has.place.length / 4, f = (v) => Array.from(v).map((x) => x.toFixed(4)).join(' ');
for (const text of places) {
    const p = text.split(',').map(Number); let at = -1, near = Infinity;
    for (let i = 0; i < n; i++) if (!has.eye[i] && has.place[4 * i + 3] > 0.5) { const d = Math.hypot(...p.map((v, a) => v - has.place[4 * i + a])); if (d < near) { near = d; at = i; } }
    const q = has.place.slice(4 * at, 4 * at + 3), face = has.faces.slice(4 * at, 4 * at + 3);
    console.log(`ASK ${text}: at ${f(q)} kept ${f(has.colors.slice(4 * at, 4 * at + 4))} asked ${f(GLIDER_COAT.at([...q], [...face], (r) => (r.test('head') ? 1 : 0)))}`);
}
