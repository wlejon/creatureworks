// Measures what the ant with the petal does (motion/sails.js): bro-headless --no-gpu <app> judge/worksail.js -- <home> <name>      (tools/judge_all.sh ant_...)
import { BUG } from "../bodies/bugs.js"; import { sailing } from "../motion/sails.js";
const [, name] = bro.app.argv, say = (s) => console.log(`COURSE ${s}`), fails = [], fail = (s) => { fails.push(s); say(`FAIL ${s}`); }, began = Date.now(), b = BUG.ant(), F = sailing(b, name), S = F.S; say(`${F.time} s, worked out in ${Date.now() - began} ms`);
let low = [9, 0, ''], fast = [0, 0, ''], was = null, bad = 0, spin = [0, 0], q0 = null, dip = [9, 0];
const turned = (q, [x, y, z]) => { const [a, b, c, w] = q, tx = 2 * (b * z - c * y), ty = 2 * (c * x - a * z), tz = 2 * (a * y - b * x); return [x + w * tx + b * tz - c * ty, y + w * ty + c * tx - a * tz, z + w * tz + a * ty - b * tx]; };
function moment(t) {
    const A = S.at(t), P = b.bones.map((_, i) => [A[16 * i + 12], A[16 * i + 13], A[16 * i + 14]]), tips = b.legs.map((l) => S.where(A, b.bones[l.bone + 3].name, l.tip)), all = [...P, ...tips]; for (const v of A) if (!Number.isFinite(v)) bad++;
    all.forEach((p, i) => { const n = b.bones[i]?.name ?? `foot of ${b.legs[i - P.length].name}`; if (p[1] < low[0]) low = [p[1], t, n]; if (was) { const v = 60 * Math.hypot(p[0] - was[i][0], p[1] - was[i][1], p[2] - was[i][2]); if (v > fast[0]) fast = [v, t, n]; } }); was = all;
    const p = F.petal(t, A); for (const v of [...p.at, ...p.q]) if (!Number.isFinite(v)) bad++; if (q0) { const d = Math.abs(p.q.reduce((s, v, i) => s + v * q0[i], 0)), a = 120 * Math.acos(Math.min(1, d)); if (a > spin[0]) spin = [a, t]; } q0 = p.q;
    // (Its top and its sides, in the ground or not.)
    if (t > 15.8) for (const [x, y] of [[0, 1.45], [0.62, 1], [-0.62, 1], [0.4, 0.6], [-0.4, 0.6]]) { const y1 = p.at[1] + turned(p.q, [x, y, 0.1])[1]; if (y1 < dip[0]) dip = [y1, t]; }
}
for (let s = 0; s < F.time * 60; s++) moment(s / 60);
say(`lowest ${(100 * low[0]).toFixed(1)} cm (${low[2]}, ${low[1].toFixed(2)} s); fastest ${fast[0].toFixed(1)} m/s (${fast[2]}, ${fast[1].toFixed(2)} s); a leg short by at most ${(100 * S.said.short[0]).toFixed(1)} cm (${S.said.short[2]}, ${S.said.short[1].toFixed(2)} s); ${S.said.steps} steps; the petal turns at most ${spin[0].toFixed(1)} rad/s (${spin[1].toFixed(2)} s), and is at least ${dip[0].toFixed(2)} m up (${dip[1].toFixed(2)} s)`);
if (low[0] < -0.03) fail('it goes into the ground'); if (fast[0] > 22) fail('it jumps from place to place'); if (S.said.short[0] > 0.06) fail('a leg does not reach'); if (spin[0] > 9) fail('the petal snaps round'); if (dip[0] < 0) fail('the petal is in the ground'); if (bad) fail('something is no number'); say(fails.length ? `${fails.length} FAILED` : 'ALL PASSED');
