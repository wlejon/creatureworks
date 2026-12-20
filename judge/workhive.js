// Measures what bees on a comb do (motion/hive.js): bro-headless --no-gpu <app> judge/workhive.js -- <home> <name>      (tools/judge_all.sh bees_...)
import { HIVE, HIVES } from "../motion/hive.js"; import { strutting } from "../motion/strut.js";
const [, name] = bro.app.argv, H = HIVES[name], say = (s) => console.log(`COURSE ${s}`), fails = [], fail = (s) => { fails.push(s); say(`FAIL ${s}`); }, began = Date.now(), B = {}, who = H.who.map((w) => ({ ...w, b: B[w.body] ??= HIVE[w.body]() })).map((w) => ({ ...w, S: strutting(w.b, w.score), low: [9, 0, ''], fast: [0, 0, ''], was: null, bad: 0 })); say(`${H.time} s, worked out in ${Date.now() - began} ms`);
const near = new Map();
function one(w, t) {
    const A = w.S.at(t), b = w.b, P = b.bones.map((_, i) => [A[16 * i + 12], A[16 * i + 13], A[16 * i + 14]]), tips = b.legs.map((l) => w.S.where(A, b.bones[l.bone + 3].name, l.tip)), all = [...P, ...tips]; for (const v of A) if (!Number.isFinite(v)) w.bad++;
    all.forEach((p, i) => { const n = b.bones[i]?.name ?? `foot of ${b.legs[i - P.length].name}`; if (p[1] < w.low[0]) w.low = [p[1], t, n]; if (w.was && !/wing/.test(n)) { const v = 60 * Math.hypot(p[0] - w.was[i][0], p[1] - w.was[i][1], p[2] - w.was[i][2]); if (v > w.fast[0]) w.fast = [v, t, n]; } }); w.was = all;
    // (Each as three balls: its head, its middle, its tail.)
    const o = (n, p) => w.S.where(A, n, p); w.balls = [[o('head', [0, 0.5, 0.53]), 0.17], [o('thorax', [0, 0.5, 0.26]), 0.2], [o('ab0', [0, 0.46, -0.15]), 0.2], [o('ab1', [0, 0.44, -0.45]), 0.16]];
}
function pairs(t) { for (let i = 0; i < who.length; i++) for (let j = i + 1; j < who.length; j++) for (const [p, r] of who[i].balls) for (const [q, s] of who[j].balls) { const d = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) - r - s, k = `${who[i].name} and ${who[j].name}`; if (!near.has(k) || d < near.get(k)[0]) near.set(k, [d, t]); if (d < -0.03) { const w = met.get(k) ?? []; if (w.length && t - w.at(-1)[1] < 0.5) w.at(-1)[1] = t; else w.push([t, t]); met.set(k, w); } } }
const met = new Map();
for (let s = 0; s < H.time * 60; s++) { for (const w of who) one(w, s / 60); pairs(s / 60); }
for (const { name: n, S, low, fast, bad } of who) { say(`${n}: ${S.said.steps} steps; lowest ${(100 * low[0]).toFixed(1)} cm (${low[2]}, ${low[1].toFixed(2)} s); fastest ${fast[0].toFixed(1)} m/s (${fast[2]}, ${fast[1].toFixed(2)} s); a leg short by at most ${(100 * S.said.short[0]).toFixed(1)} cm (${S.said.short[2]}, ${S.said.short[1].toFixed(2)} s)`); if (low[0] < -0.03) fail(`${n} goes into the comb`); if (fast[0] > 26) fail(`${n} jumps from place to place`); if (S.said.short[0] > 0.06) fail(`a leg of ${n}'s does not reach`); if (bad) fail('something is no number'); }
for (const [k, [d, t]] of near) { say(`${k} come to ${(100 * d).toFixed(0)} cm (${t.toFixed(2)} s)`); if (d < -0.03) fail(`${k} are in each other: ${met.get(k).map((v) => v.map((q) => q.toFixed(1)).join('..')).join(', ')}`); }
{ const p = (t) => who[0].S.place(t).map((v) => v.toFixed(2)).join(','); say(`she is at ${[8, 13, 18, 24, 30, 38, 52, 58, 74].map((t) => `${t}: ${p(t)}`).join(' | ')}`); } say(fails.length ? `${fails.length} FAILED` : 'ALL PASSED');
