// Measures what comes out of its case (motion/hatch.js): bro-headless --no-gpu <app> judge/workhatch.js -- <home> <name>      (tools/judge_all.sh hatch_...)
import { FLIER } from "../bodies/flies.js"; import { hatching, CASE } from "../motion/hatch.js";
const [, name] = bro.app.argv, say = (s) => console.log(`COURSE ${s}`), fails = [], fail = (s) => { fails.push(s); say(`FAIL ${s}`); }, b = FLIER.butterfly(), F = hatching(b, name);
let fast = [0, 0, ''], was = null, bad = 0, out = [0, 0, ''], jerk = [0, 0, '']; let v0 = null;
for (let s = 0; s < F.time * 60; s++) {
    const t = s / 60, A = F.at(t), P = b.bones.map((_, i) => [A[16 * i + 12], A[16 * i + 13], A[16 * i + 14]]); for (const v of A) if (!Number.isFinite(v)) bad++;
    P.forEach((p, i) => { const n = b.bones[i].name; if (was) { const v = 60 * Math.hypot(...p.map((q, e) => q - was[i][e])); if (v > fast[0] && !/wing/.test(n)) fast = [v, t, n]; } });
    // (In its case until it splits: no wing, no head out through its side.)
    if (t < 16) P.forEach((p, i) => { if (!/^(head|thorax|ab)/.test(b.bones[i].name)) return; const d = Math.hypot(p[0], p[2]) - CASE.r(Math.max(0, Math.min(1, (CASE.top - 0.04 - p[1]) / (CASE.long - 0.04)))); if (d > out[0]) out = [d, t, b.bones[i].name]; }); was = P;
}
say(`${F.time} s; fastest ${fast[0].toFixed(1)} m/s (${fast[2]}, ${fast[1].toFixed(2)} s); a leg short by at most ${(100 * F.said.short[0]).toFixed(1)} cm (${F.said.short[2]}, ${F.said.short[1].toFixed(2)} s); out of its case by ${(100 * out[0]).toFixed(1)} cm (${out[2]}, ${out[1].toFixed(1)} s)`);
if (fast[0] > 8) fail('it jumps from place to place'); if (F.said.short[0] > 0.03) fail('a leg does not reach what it holds'); if (out[0] > 0.05) fail('it is out of its case before it is'); if (bad) fail('something is no number'); say(fails.length ? `${fails.length} FAILED` : 'ALL PASSED');
