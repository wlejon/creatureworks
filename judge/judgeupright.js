// Judges what one that stands up does (uprights.js, upright.js) by measuring it, and keeps it for the viewer as judgecourse.js does.
//   bro-headless --no-gpu --grant files tests/_smoke_app judge/judgeupright.js -- <home> <name> [picture.png]
import { stood, STANDS } from "../motion/upright.js"; import { deep, solid } from "../motion/solid.js"; import { cleared } from "../motion/clear.js";
import { UPRIGHTS as FIRST } from "../acts/uprights.js";
import { TEMPERS } from "../acts/tempers.js";
import { RESTS } from "../acts/rests.js";
import { DANCED } from "../acts/dances.js";
import { YAWNED } from "../acts/yawns.js";
import { COUNTENANCES } from "../acts/countenances.js"; import { ownAct } from "../acts/load.js";
const UPRIGHTS = { ...FIRST, ...TEMPERS, ...RESTS, ...DANCED, ...YAWNED };
const fs = require('fs'), [HOME, name, picture] = bro.app.argv, upright = UPRIGHTS[name] ?? await ownAct('UPRIGHTS', name), score = upright && { ...upright, parts: { ...COUNTENANCES[name], ...upright.parts } }, say = (s) => console.log(`COURSE ${s}`), fails = [], fail = (s) => { fails.push(s); say(`FAIL ${s}`); };
if (!score) throw new Error(`nothing upright called ${name}: ${Object.keys(UPRIGHTS).join(', ')}`);
const began = Date.now(), about = JSON.parse(fs.readFileSync(`${HOME}/maps/${score.creature}_body.json`, 'utf8')), { bones } = about, SOLID = `${HOME}/maps/${score.creature}_solid.json`, S = stood(fs.existsSync(SOLID) ? Object.assign(about, { solid: JSON.parse(fs.readFileSync(SOLID, 'utf8')) }) :about, score), how = { ...STANDS[score.creature], ...score.how }, { rate, time, of } = S, n = Math.ceil(time * rate), nb = bones.length, F = Array.from({ length: n }, (_, s) => S.frame(s / rate)), sub = (a, b) => a.map((v, i) => v - b[i]), len = (a) => Math.hypot(...a), P = (s, b) => F[s].J[b];
const app = (m, v) => [0, 1, 2].map((r) => m[3 * r] * v[0] + m[3 * r + 1] * v[1] + m[3 * r + 2] * v[2]), on = (s, b, p) => app(F[s].M[b], sub(p, bones[b].at)).map((v, e) => v + P(s, b)[e]), turnOf = (a, b) => { let t = 0; for (let k = 0; k < 9; k++) t += a[k] * b[k]; return Math.acos(Math.max(-1, Math.min(1, (t - 1) / 2))); };
cleared(fs, SOLID, about, F, rate, say);
say(`${time} s, ${S.falls.filter((f) => f.on > 0 && f.off < time).length} footfalls, worked out in ${Date.now() - began} ms`);
for (const [what, t, side, much] of S.said.slice(0, 4)) if (t > 0 && t < time) fail(`${what} at ${t.toFixed(2)} ${side} (${much.toFixed(3)})`);
// Its feet: they stay where they are put, and nothing of it goes under the ground.
let slid = [0, 0, '']; for (let s = 1; s < n; s++) for (const k of 'lr') { const f = F[s].feet[k], g = F[s - 1].feet[k], b = S.sides[k].ball; if (f.air || g.air) continue; const d = Math.hypot(P(s, b)[0] - P(s - 1, b)[0], P(s, b)[2] - P(s - 1, b)[2]); if (d > slid[0]) slid = [d, s / rate, k]; }
say(`its feet slip ${(1000 * slid[0]).toFixed(1)} mm a step of time at most, at ${slid[1].toFixed(1)}`); if (slid[0] > 0.002) fail(`its ${slid[2]} foot slides`);
let low = [9, 0, '']; for (let s = 0; s < n; s += 2) for (const b of bones.keys()) { if (/^leg\d\.3/.test(bones[b].name)) continue; const y = P(s, b)[1]; if (y < low[0]) low = [y, s / rate, bones[b].name]; } say(`lowest of it ${(100 * low[0]).toFixed(1)} cm, ${low[2]} at ${low[1].toFixed(1)}`); if (low[0] < 0.02) fail('it goes into the ground');
// Its weight: where it would have to press on the ground to move as it does, and how far that is outside its feet.
if (how.mass) {
    const mass = Object.entries(how.mass).map(([b, m]) => [of[b], m]), all = mass.reduce((s, [, m]) => s + m, 0), C = F.map((_, s) => { const c = [0, 0, 0]; for (const [b, m] of mass) { const p = bones[b].name === 'chest' ? on(s, b, [0, bones[b].at[1] + 0.12 * S.tall, bones[b].at[2]]) : P(s, b); for (let e = 0; e < 3; e++) c[e] += m * p[e] / all; } return c; });
    let over = [0, 0], g = Math.round(0.05 * rate); for (let s = 2 * g; s + 2 * g < n; s++) {
        if (F[s].sat > 0.1) continue;   // (what it sits on holds it)
        const a = [0, 2].map((e) => (C[s + g][e] - 2 * C[s][e] + C[s - g][e]) * rate * rate / g / g), z = [0, 2].map((e, i) => C[s][e] - C[s][1] * a[i] / 9.81), pts = []; for (const k of 'lr') { const f = F[s].feet[k], q = S.sides[k]; if (f.air) continue; for (const [x, zz] of how.sole) pts.push([0, 2].map((e) => on(s, q.ankle, [q.g * x, 0, zz])[e])); }
        // (How far outside the hull of its soles: the least over all ways of looking.)
        let out = -9; for (let k = 0; k < 24; k++) { const u = [Math.cos(k * Math.PI / 12), Math.sin(k * Math.PI / 12)], top = Math.max(...pts.map((p) => p[0] * u[0] + p[1] * u[1])); out = Math.max(out, z[0] * u[0] + z[1] * u[1] - top); } if (out > over[0]) over = [out, s / rate]; }
    say(`its weight goes ${(100 * over[0]).toFixed(1)} cm outside its feet at most, at ${over[1].toFixed(1)}`); if (over[0] > (score.over ?? 0.07) * S.tall) fail('it would fall');
}
// Its hands and arms stay out of it.
const solids = about.solid && solid(about.solid), through = new Map(), TRUNK = solids?.of((b) => /^(chest|belly|loin|pelvis|neck0|head|nose1?|brow[+-]|smile[+-]|jaw|leg\d\.0)$/.test(b)), ARMS = solids && ["+", "-"].map((g) => solids.of((b) => b.endsWith(g) && !/^(ear|arm|brow|smile)/.test(b)));
if (solids) for (let s = 0; s < n; s += 6) { const { M, J } = F[s], put = (L) => L.map((p) => solids.put(p, M, J)), T = put(TRUNK), A = ARMS.map(put); for (const e of [0, 1]) for (const p of ARMS[e]) { if (/^fore/.test(p.name) && len(p.mid) < 0.22) continue; for (const b of solids.balls(p, M, J)) for (const o of [...T, ...(e ? A[0] : [])]) { const h = deep(o, b[0], b[1], b[2], b[3] - (/^fore/.test(p.name) && !o.p.name.endsWith("+") ? 0.04 : 0)); /* (its forearm and its trunk are both deep in hair) */ if (h) { const k = `${p.name} in ${o.p.name}`, was = through.get(k) ?? [0, 0, 0]; through.set(k, h[0] > was[0] ? [h[0], s / rate, was[2] + 1] : [was[0], was[1], was[2] + 1]); } } } }
const worst = [...through].sort((a, b) => b[1][0] - a[1][0]), deepest = worst[0]?.[1][0] ?? 0;
say(`deepest in it: ${worst.slice(0, 5).map(([k, [d, t]]) => `${(100 * d).toFixed(1)} cm ${k} at ${t.toFixed(1)}`).join("; ") || "nothing"}`); if (deepest > (score.deep ?? 0.035)) fail("an arm goes through it");
let spun = [0, 0, ''], jerk = [0, 0, '']; for (let s = 1; s + 1 < n; s++) for (let b = 0; b < nb; b++) { const w = turnOf(F[s + 1].M[b], F[s - 1].M[b]) * rate / 2 * (/^(nose|ear|belly)/.test(bones[b].name) ? 0.5 : 1); /* (what flaps may) */ if (w > spun[0]) spun = [w, s / rate, bones[b].name]; const j = len([0, 1, 2].map((e) => P(s + 1, b)[e] - 2 * P(s, b)[e] + P(s - 1, b)[e])) * rate * rate / 9.81; if (j > jerk[0]) jerk = [j, s / rate, bones[b].name]; }
say(`turns quickest: ${spun[2]} ${spun[0].toFixed(1)} rad/s at ${spun[1].toFixed(1)}; thrown hardest: ${jerk[2]} ${jerk[0].toFixed(1)} g at ${jerk[1].toFixed(2)}`); if (spun[0] > (score.whips ?? 9)) fail('something whips round'); if (jerk[0] > (score.hard ?? 4)) fail('something is thrown with a jerk');
for (const [b, t] of score.tell ?? []) { const s = Math.min(n - 1, Math.round(t * rate)), i = of[b]; say(`its ${b} at ${t}: ${P(s, i).map((v) => v.toFixed(3)).join(', ')}`); }
{ const bad = F.findIndex((f) => ![...f.at, ...f.where, ...f.life].every(Number.isFinite)); if (bad >= 0) fail(`something of it is not a number at ${(bad / rate).toFixed(2)}`); }
say(fails.length ? `${fails.length} FAILED` : 'ALL PASSED');
const life = F[0].life.length, wide = 16 * nb + 4 + 4 + 5 + life, all = new Float32Array(wide * n); for (const [s, f] of F.entries()) { all.set(f.at, wide * s); all.set([...f.pulls, ...f.where, 1, 0, 0, 0, 0, ...f.life], wide * s + 16 * nb); }
fs.writeFileSync(`${HOME}/viewer/gone/${name}.bin`, new Uint8Array(all.buffer)); fs.writeFileSync(`${HOME}/viewer/gone/${name}.json`, JSON.stringify({ time, rate, steps: n, wide, legs: 4, names: bones.map((b) => b.name), over: score.trunks ?? [], marks: score.marks ?? {}, scale: 1, wings: true, high: 1.28 * S.tall, life }));
if (picture) {
    const N = 24, cols = 8, w = 240, h = 300, k = document.createElement('canvas'), big = 100; k.width = w * cols; k.height = h * N / cols; const x = k.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, k.width, k.height);
    for (let f = 0; f < N; f++) { const s = Math.min(n - 1, Math.round(time * f / (N - 1) * rate)), ox = (f % cols) * w + w / 2, oy = Math.floor(f / cols) * h + h - 24, c = F[s].where, q = (p) => [ox + big * (0.8 * (p[0] - c[0]) - 0.6 * (p[2] - c[2])), oy - big * p[1] + 0.2 * big * (0.6 * (p[0] - c[0]) + 0.8 * (p[2] - c[2]))]; x.strokeStyle = '#8bd'; x.beginPath(); x.moveTo(ox - w / 2, oy); x.lineTo(ox + w / 2, oy); x.stroke(); for (const [i, b] of bones.entries()) if (b.parent >= 0 && i) { x.strokeStyle = /\+$/.test(b.name) || /^leg0/.test(b.name) ? '#c33' : /-$/.test(b.name) || /^leg/.test(b.name) ? '#36c' : '#222'; x.lineWidth = 3; x.beginPath(); x.moveTo(...q(P(s, b.parent))); x.lineTo(...q(P(s, i))); x.stroke(); } x.fillStyle = '#222'; x.font = '14px sans-serif'; x.fillText(`${(s / rate).toFixed(1)} s`, ox - w / 2 + 8, oy - h + 44); }
    document.body.append(k); flush(); fs.writeFileSync(picture, Buffer.from(k.toDataURL('image/png').split(',')[1], 'base64'));
}
