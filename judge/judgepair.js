// Judges two courses together (each already judged and kept by judgecourse.js): antlers that meet but do not go through each other, bodies that stay apart.
//   bro-headless --no-gpu --grant files <app> judge/judgepair.js -- <home> <course> <course>
import { antlers, meeting } from "../bodies/antlers.js";
const fs = require('fs'), [HOME, ...names] = bro.app.argv, say = (s) => console.log(`PAIR ${s}`), fails = [], fail = (s) => { fails.push(s); say(`FAIL ${s}`); };
const two = names.map((n) => { const about = JSON.parse(fs.readFileSync(`${HOME}/viewer/gone/${n}.json`, 'utf8')), raw = fs.readFileSync(`${HOME}/viewer/gone/${n}.bin`); return { ...about, all: new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength)) }; });
const horns = antlers().map((l) => ({ line: l.line.filter((_, i) => i % 3 === 0 || i === l.line.length - 1), r: l.r.filter((_, i) => i % 3 === 0 || i === l.r.length - 1) }));
const bone = (c, s, i) => { const o = c.wide * s, w = o + 16 * c.names.length + c.legs, a = c.all, m = o + 16 * i; return { m: a.subarray(m, m + 12), at: [a[m + 12] + a[w], a[m + 13], a[m + 14] + a[w + 2]] }; }, put = ({ m, at }) => horns.map((l) => ({ r: l.r, line: l.line.map((p) => [0, 1, 2].map((k) => m[k] * p[0] + m[4 + k] * p[1] + m[8 + k] * p[2] + at[k])) }));
const [a, b] = two, head = a.names.indexOf('head'), marks = a.marks, n = Math.min(a.steps, b.steps); let deep = [-9, 0], loose = 0, held = 0, few = [9, 0]; const told = [];
for (let s = 0; s < n; s += 6) { const t = s / a.rate, A = bone(a, s, head), B = bone(b, s, head); if (Math.hypot(...A.at.map((v, k) => v - B.at[k])) > 1.8) continue; const m = meeting(put(A), put(B), 0.012); if (m.deep > deep[0]) deep = [m.deep, t]; if (marks.locks.some(([from, to]) => t > from && t < to)) { held++; if (m.deep < -0.012) loose++; if (m.touch < few[0]) few = [m.touch, t]; } if (s % 60 === 0) told.push(`${t.toFixed(1)}: ${(1000 * m.deep).toFixed(0)} mm, ${m.touch}`); }
say(`antlers: ${told.join('; ')}`); say(`deepest ${(1000 * deep[0]).toFixed(0)} mm at ${deep[1].toFixed(2)}; ${(100 * loose / held).toFixed(0)}% of the time they are locked none touches`);
if (deep[0] > 0.014) fail('antlers go through each other'); if (loose / held > 0.1) fail('antlers are not locked');
// (Their bodies, as balls about their bones.)
const size = (n) => (/pelvis|loin|chest/.test(n) ? 0.2 : /neck/.test(n) ? 0.11 : n === 'head' ? 0.07 : /^leg/.test(n) ? 0.03 : 0); let near = [9, 0, ''];
for (let s = 0; s < n; s += 6) { const P = two.map((c) => c.names.map((_, i) => bone(c, s, i).at)); for (const [i, x] of a.names.entries()) if (size(x)) for (const [j, y] of b.names.entries()) if (size(y)) { const d = Math.hypot(...P[0][i].map((v, k) => v - P[1][j][k])) - size(x) - size(y); if (d < near[0]) near = [d, s / a.rate, `${x} and ${y}`]; } }
say(`bodies come to ${(100 * near[0]).toFixed(0)} cm (${near[2]} at ${near[1].toFixed(2)})`); if (near[0] < 0.02) fail('bodies touch');
say(fails.length ? `${fails.length} FAILED` : 'ALL PASSED');
