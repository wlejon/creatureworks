// Flesh that was fitted to pictures, kept when its ears (app/pinna.js's sheets) are made otherwise than they were then: all else of it stays as it was fitted, its ears are as they are built now.
//   bro-headless --no-gpu demos/menagerie app/refit.js -- <flesh.bin> <creature>        (written over, only if all else is the same mesh; what it was is put by as <flesh.bin>.was)
import { BODY } from "./body.js";
const fs = require('fs'), [path, creature] = bro.app.argv, raw = fs.readFileSync(path), all = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength)), was = (all.length - 1) / 11, say = (s) => console.log(`FLESH ${creature}: ${s}`);
const { mesh, skin, frame } = BODY[creature](Number(all[0].toFixed(5))), P = mesh.positions, N = mesh.normals, n = P.length / 3, names = frame.bones.map(([b]) => b);
if (n === was) say('it is as it was made: nothing to do');
else {
    // (An ear's two sheets are a long run of places that are wholly an ear's bone; both ears' may be one run.)
    const ear = (i) => i < n && /^ear[+-]$/.test(names[skin.boneIndices[4 * i]]) && skin.boneWeights[4 * i] > 0.999, runs = []; for (let i = 0; i < n; i++) if (ear(i)) { const a = i; while (ear(i)) i++; if (i - a >= 600) runs.push([a, i]); }
    const now = runs.reduce((s, [a, b]) => s + b - a, 0), share = (now - (n - was)) / now; if (!(share > 0 && runs.every(([a, b]) => Number.isInteger((b - a) * share)))) throw new Error(`more than its ears differ: ${was} places then, ${n} now, ${now} of them its ears'`);
    const then = new Int32Array(n).fill(-1); let k = 0; for (let i = 0; i < n; i++) { const r = runs.find(([a]) => a === i); if (r) { k += (r[1] - r[0]) * share; i = r[1] - 1; } else then[i] = k++; }
    let worst = 0, sum = 0; for (let i = 0; i < n; i++) if (then[i] >= 0) { const j = then[i], d = Math.hypot(all[1 + 3 * j] - P[3 * i], all[2 + 3 * j] - P[3 * i + 1], all[3 + 3 * j] - P[3 * i + 2]); worst = Math.max(worst, d); sum += d; }
    say(`${was} places then, ${n} now; its ears are ${runs.map((r) => r.join(' to ')).join(', ')}; all else is ${(1000 * sum / (n - now)).toFixed(1)} mm from where it is built on the whole, ${(1000 * worst).toFixed(0)} at most`);
    if (k !== was || sum / (n - now) > 0.02 || worst > 0.15) throw new Error('that is another mesh');
    const out = new Float32Array(1 + 11 * n), lists = [[0, 3, P], [3, 1, null], [4, 1, null], [5, 3, N], [8, 3, N]]; out[0] = all[0];
    for (const [at, w, built] of lists) for (let i = 0; i < n; i++) for (let c = 0; c < w; c++) out[1 + at * n + w * i + c] = then[i] >= 0 ? all[1 + at * was + w * then[i] + c] : built ? built[w * i + c] : 0;
    fs.writeFileSync(`${path}.was`, raw); fs.writeFileSync(path, new Uint8Array(out.buffer)); say('written');
}
