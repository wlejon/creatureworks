// A bird's neck through a stretch of its clip, seen from its body.   bro-headless --no-gpu <app> judge/necks.js -- <creature> <from> <to> <step>
//   long: its length over its built one; bend: how far it is laid forward (+) or back of how it was built (degrees); tip: how far its head is tipped down past its body (degrees)
import { BIRD } from "../bodies/birds.js"; import { perch } from "../motion/perch.js"; import { PERCH } from "../acts/birdspecs.js";
const [creature, from, to, step] = bro.app.argv, body = BIRD[creature](), F = perch(body, PERCH[creature]), I = F.index, at = (n) => body.bones[I[n]].at, sub = (a, b) => a.map((v, i) => v - b[i]), back = (M, v) => [0, 1, 2].map((i) => M[i] * v[0] + M[3 + i] * v[1] + M[6 + i] * v[2]);
const d0 = sub(at('head'), at('neck0')), long0 = Math.hypot(...d0), line = [];
for (let t = Number(from); t < Number(to); t += Number(step)) {
    const p = F.pose(t), m = p.M[I.body], o = sub(at('neck0'), at('body')), root = [0, 1, 2].map((i) => p.at[I.body][i] + m[3 * i] * o[0] + m[3 * i + 1] * o[1] + m[3 * i + 2] * o[2]), d = back(m, sub(p.at[I.head], root)), f = back(m, [2, 5, 8].map((i) => p.M[I.head][i]));
    const A = (v) => Math.atan2(v[2], v[1]) * 180 / Math.PI; line.push(`${t.toFixed(2)}: long ${(Math.hypot(...d) / long0).toFixed(2)} bend ${(A(d) - A(d0)).toFixed(0)} tip ${(Math.atan2(-f[1], f[2]) * 180 / Math.PI).toFixed(0)}`);
}
for (const l of line) console.log('FLY ' + l);
