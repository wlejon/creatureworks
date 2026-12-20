// Flesh that was fitted to pictures, kept when what is laid on its body (ears, lids, eyes, hooves: a body's `more`) is made otherwise than it was then: its skin stays as it was fitted, what is
// laid on it is as it is built now, moved as the skin about it was.
//   bro-headless --no-gpu demos/menagerie bodies/refit.js -- <flesh.bin> <creature>        (written over, only if its skin is the same mesh; what it was first is kept as <flesh.bin>.was)
import { bodyOf } from "./load.js";
const fs = require('fs'), [path, creature] = bro.app.argv, raw = fs.readFileSync(path), all = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength)), was = (all.length - 1) / 11, say = (s) => console.log(`FLESH ${creature}: ${s}`);
const { mesh } = (await bodyOf(creature))(Number(all[0].toFixed(5))), P = mesh.positions, N = mesh.normals, I = mesh.indices, n = P.length / 3;
// (Its skin comes first: up to the last place of its largest piece.)
const root = Int32Array.from({ length: n }, (_, i) => i), find = (i) => { while (root[i] !== i) i = root[i] = root[root[i]]; return i; }; for (let t = 0; t < I.length; t += 3) { root[find(I[t])] = find(I[t + 1]); root[find(I[t + 1])] = find(I[t + 2]); }
const many = new Map(); for (let i = 0; i < n; i++) many.set(find(i), (many.get(find(i)) ?? 0) + 1); const main = [...many].reduce((a, b) => (b[1] > a[1] ? b : a))[0]; let S = n; while (find(S - 1) !== main) S--;
const gone = (i, a) => all[1 + 3 * i + a] - P[3 * i + a]; let worst = 0, sum = 0; if (S <= was) for (let i = 0; i < S; i++) { const d = Math.hypot(gone(i, 0), gone(i, 1), gone(i, 2)); worst = Math.max(worst, d); sum += d; }
say(`${was} places then, ${n} now, ${S} of them its skin, ${(1000 * sum / S).toFixed(1)} mm from where it is built on the whole, ${(1000 * worst).toFixed(0)} at most`);
if (S > was || sum / S > 0.02 || worst > 0.15) throw new Error('its skin is another mesh');
// Each piece laid on it: as the skin within 3 cm of it (or the nearest of it) was moved, on the whole.
const moved = new Map(); for (let i = S; i < n; i++) { const r = find(i), m = moved.get(r) ?? { lo: [9, 9, 9], hi: [-9, -9, -9] }; for (let a = 0; a < 3; a++) { m.lo[a] = Math.min(m.lo[a], P[3 * i + a]); m.hi[a] = Math.max(m.hi[a], P[3 * i + a]); } moved.set(r, m); }
for (const m of moved.values()) { for (const reach of [0.005, 0.03, 0.1, 1]) { const s = [0, 0, 0]; let k = 0; for (let i = 0; i < S; i++) if ([0, 1, 2].every((a) => P[3 * i + a] > m.lo[a] - reach && P[3 * i + a] < m.hi[a] + reach)) { k++; for (let a = 0; a < 3; a++) s[a] += gone(i, a); } if (k > 20) { m.by = s.map((v) => v / k); break; } } m.by ??= [0, 0, 0]; }
const out = new Float32Array(1 + 11 * n), lists = [[0, 3, P], [3, 1, null], [4, 1, null], [5, 3, N], [8, 3, N]]; out[0] = all[0];
for (const [at, w, built] of lists) for (let i = 0; i < n; i++) for (let c = 0; c < w; c++) out[1 + at * n + w * i + c] = i < S ? all[1 + at * was + w * i + c] : built ? built[w * i + c] + (at ? 0 : moved.get(find(i)).by[c]) : 0;
if (!fs.existsSync(`${path}.was`)) fs.writeFileSync(`${path}.was`, raw); fs.writeFileSync(path, new Uint8Array(out.buffer));
say(`written; ${moved.size} pieces laid on it, moved ${(1000 * Math.max(0, ...[...moved.values()].map((m) => Math.hypot(...m.by)))).toFixed(0)} mm at most`);
