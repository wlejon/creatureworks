// Measures a mother and her young (motion/brood.js): bro-headless --no-gpu <app> judge/workbrood.js -- <home> <name>      (tools/judge_all.sh spider_...)
import { BUG } from "../bodies/bugs.js"; import { brooding } from "../motion/brood.js";
const [, name] = bro.app.argv, say = (s) => console.log(`COURSE ${s}`), fails = [], fail = (s) => { fails.push(s); say(`FAIL ${s}`); }, began = Date.now(), body = BUG.spider(), F = brooding(body, name); say(`${F.time} s, ${F.n} young, worked out in ${Date.now() - began} ms`);
let low = [9, 0, ''], fast = [0, 0, ''], yfast = [0, 0, 0], ylow = [9, 0, 0], bad = 0, was = null, ywas = null, near = [9, 0];
function moment(t) {
    const A = F.at(t), { rows, where } = F.young(t, A), P = body.bones.map((_, i) => [A[16 * i + 12], A[16 * i + 13], A[16 * i + 14]]); for (const v of A) if (!Number.isFinite(v)) bad++; for (const v of rows) if (!Number.isFinite(v)) bad++;
    body.legs.forEach((l) => { const i = l.bone + 3, o = 16 * i, r = l.tip.map((v, e) => v - body.bones[i].at[e]); P.push([0, 1, 2].map((e) => P[i][e] + A[o + e] * r[0] + A[o + 4 + e] * r[1] + A[o + 8 + e] * r[2])); });
    P.forEach((p, i) => { const n = body.bones[i]?.name ?? `foot of ${body.legs[i - body.bones.length].name}`; if (p[1] < low[0]) low = [p[1], t, n]; if (was) { const v = 60 * Math.hypot(...p.map((e, k) => e - was[i][k])); if (v > fast[0]) fast = [v, t, n]; } });
    where.forEach((p, i) => { if (p[1] < ylow[0]) ylow = [p[1], t, i]; if (ywas) { const v = 60 * Math.hypot(...p.map((e, k) => e - ywas[i][k])); if (v > yfast[0]) yfast = [v, t, i]; } });
    // (Those on the ground, and her feet and face: is one trodden on?)
    for (const i of [0, 1]) if (where[i][1] < 0.06) for (const [j, p] of P.entries()) if (p[1] < 0.12) { const d = Math.hypot(...p.map((e, k) => e - where[i][k])); if (d < near[0] && !(t > F.score.lost[i].climbs[0] - 0.6)) near = [d, t, i, body.bones[j]?.name ?? 'a foot']; }
    was = P; ywas = where;
}
for (let s = 0; s < F.time * 60; s++) moment(s / 60);
say(`she: ${F.S.said.steps} steps; lowest ${(100 * low[0]).toFixed(1)} cm (${low[2]}, ${low[1].toFixed(2)} s); fastest ${fast[0].toFixed(1)} m/s (${fast[2]}, ${fast[1].toFixed(2)} s); a leg short by at most ${(100 * F.S.said.short[0]).toFixed(1)} cm (${F.S.said.short[2]}, ${F.S.said.short[1].toFixed(2)} s)`);
say(`they: lowest ${(100 * ylow[0]).toFixed(1)} cm (${ylow[2]}, ${ylow[1].toFixed(2)} s); fastest ${yfast[0].toFixed(1)} m/s (${yfast[2]}, ${yfast[1].toFixed(2)} s); one who fell has her ${near[3]} ${(100 * near[0]).toFixed(1)} cm from it at ${near[1].toFixed(2)} s`);
if (low[0] < -0.03) fail('she goes into the ground'); if (fast[0] > 28) fail('she jumps from place to place'); if (F.S.said.short[0] > 0.06) fail('she has a leg that does not reach'); if (ylow[0] < 0) fail('one goes into the ground'); if (yfast[0] > 9) fail('one jumps from place to place'); if (near[0] < 0.06) fail('one is trodden on'); if (bad) fail('something is no number'); say(fails.length ? `${fails.length} FAILED` : 'ALL PASSED');
