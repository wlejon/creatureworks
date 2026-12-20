// The worn skins made small, to be put where any app can fetch them (broworkshop/lib/nature/skins.js tells how they are kept), each read back and laid beside what it was made from.
//   bro-headless --no-gpu --grant files tests/_smoke_app bodies/pack.js -- <home> <names, comma between>     -> film/assets/creatures/<name>-<edition>/skin.{json,bin.gz}       (tools/pack.sh: all of them)
import { packSkin, readSkin, skinFolder } from "../../broworkshop/lib/nature/skins.js";
const fs = require('fs'), [home, names] = bro.app.argv, KINDS = { Float32Array, Uint32Array }, say = (s) => console.log(`PACK ${s}`);
for (const name of names.split(',')) {
    const about = JSON.parse(fs.readFileSync(`${home}/viewer/worn/${name}.json`, 'utf8')), raw = fs.readFileSync(`${home}/viewer/worn/${name}.bin`), buf = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength), was = {}; let at = 0;
    for (const [k, [kind, long]] of Object.entries(about.lists)) { was[k] = new KINDS[kind](buf, at, long); at += 4 * long; }
    const t1 = Date.now(), { json, gz } = await packSkin(about, was), took = Date.now() - t1, dir = `${home}/film/assets/${skinFolder(name)}`;
    fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(`${dir}/skin.json`, JSON.stringify(json)); fs.writeFileSync(`${dir}/skin.bin.gz`, gz);
    const t0 = Date.now(), is = await readSkin(dir), ms = Date.now() - t0, off = [], wrong = [];
    for (const k of Object.keys(about.lists)) {
        const A = was[k], B = is.lists[k]; if (!B || B.length !== A.length || B.constructor !== A.constructor) { wrong.push(`${k} is of another kind`); continue; }
        // (The fourth of `faces` is not used.)
        let most = 0; const far = json.columns[k] ? Math.max(...json.columns[k].map((c) => c[1])) : 0; for (let i = 0; i < A.length; i++) { if (k === 'faces' && i % 4 === 3) continue; const d = Math.abs(A[i] - B[i]); if (!(d <= most)) most = d; }
        if (about.lists[k][0] === 'Uint32Array' ? most !== 0 : !(most < (k === 'share' ? 0.005 : k === 'colors' ? 2e-5 /* (kept as its root: twice the step, at 1) */ : 1e-6 + far / 1.2e5))) wrong.push(`${k} is off by ${most}`); if (most) off.push(`${k} ${most.toPrecision(1)}`);
    }
    const { lists: _, ...rest } = about; if (JSON.stringify(rest) !== JSON.stringify(is.about)) wrong.push('what is told of it is otherwise');
    say(`${wrong.length ? `FAIL ${wrong.join('; ')}` : 'ok'} ${name}: ${(raw.length / 1e6).toFixed(1)} -> ${(gz.length / 1e6).toFixed(2)} MB, made in ${took.toFixed(0)} ms, read in ${ms.toFixed(0)} ms; off by at most ${off.join(', ')}`);
}
