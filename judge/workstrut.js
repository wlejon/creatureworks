// Measures what the two hoppers do (motion/strut.js): bro-headless --no-gpu <app> judge/workstrut.js -- <home> <name>      (tools/judge_all.sh strut_...)
import { STRUTTER } from "../bodies/strutter.js"; import { strutting, STRUTS } from "../motion/strut.js";
const [, name] = bro.app.argv, score = STRUTS[name], say = (s) => console.log(`COURSE ${s}`), fails = [], fail = (s) => { fails.push(s); say(`FAIL ${s}`); }, began = Date.now();
const bodies = { he: STRUTTER.strutter(), she: STRUTTER.chooser() }, both = Object.entries(bodies).map(([who, b]) => ({ who, b, S: strutting(b, score[who]) })); say(`${score.time} s, worked out in ${Date.now() - began} ms`);
const low = { he: [9, 0, ''], she: [9, 0, ''] }, fast = { he: [0, 0, ''], she: [0, 0, ''] }, was = {}; let near = [9, 0], bad = 0;
function moment(t) {
    const M = both.map(({ who, b, S }) => {
        const A = S.at(t), P = []; for (let i = 0; i < b.bones.length; i++) { const o = 16 * i; for (let e = 0; e < 16; e++) if (!Number.isFinite(A[o + e])) bad++; P.push([A[o + 12], A[o + 13], A[o + 14]]); }
        // (Its feet: the ends of the last of each leg's bones.)
        const tips = b.legs.map((l) => { const i = l.bone + 3, o = 16 * i, r = l.tip.map((v, e) => v - b.bones[i].at[e]); return [0, 1, 2].map((e) => P[i][e] + A[o + e] * r[0] + A[o + 4 + e] * r[1] + A[o + 8 + e] * r[2]); });
        [...P, ...tips].forEach((p, i) => { const n = b.bones[i]?.name ?? `foot of ${b.legs[i - P.length].name}`; if (p[1] < low[who][0]) low[who] = [p[1], t, n]; if (was[who]) { const q = was[who][i], v = 60 * Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); if (v > fast[who][0]) fast[who] = [v, t, n]; } }); was[who] = [...P, ...tips]; return P[0];
    });
    const d = Math.hypot(M[0][0] - M[1][0], M[0][2] - M[1][2]); if (d < near[0]) near = [d, t];
}
for (let s = 0; s < score.time * 60; s++) moment(s / 60);
for (const { who, S } of both) { say(`${who}: ${S.said.steps} steps; lowest ${(100 * low[who][0]).toFixed(1)} cm (${low[who][2]}, ${low[who][1].toFixed(2)} s); fastest ${fast[who][0].toFixed(1)} m/s (${fast[who][2]}, ${fast[who][1].toFixed(2)} s); a leg short by at most ${(100 * S.said.short[0]).toFixed(1)} cm (${S.said.short[2]}, ${S.said.short[1].toFixed(2)} s)`); if (low[who][0] < -0.03) fail(`${who} goes into the ground`); if (fast[who][0] > 28) fail(`${who} jumps from place to place`); if (S.said.short[0] > 0.06 /* (for a hundredth of a second, in a dash) */) fail(`${who} has a leg that does not reach`); }
say(`nearest ${near[0].toFixed(2)} m (${near[1].toFixed(2)} s)`); if (near[0] < 0.75) fail('they are in each other'); if (bad) fail('something is no number'); say(fails.length ? `${fails.length} FAILED` : 'ALL PASSED');
