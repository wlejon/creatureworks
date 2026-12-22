// Judges a swim (swims.js) by measuring it, and keeps it for the viewer as judgecourse.js does.
//   bro-headless --no-gpu --grant files tests/_smoke_app judge/judgeswim.js -- <home> <name> [picture.png]
import { swum } from "../motion/swim.js";
import { slid } from "../motion/slither.js"; import { cleared } from "../motion/clear.js";
import { SWUM } from "../acts/swims.js"; import { ownAct } from "../acts/load.js";
const fs = require('fs'), [HOME, name, picture] = bro.app.argv, score = SWUM[name] ?? await ownAct('SWUM', name), say = (s) => console.log(`COURSE ${s}`), fails = [], fail = (s) => { fails.push(s); say(`FAIL ${s}`); };
if (!score) throw new Error(`no swim called ${name}: ${Object.keys(SWUM).join(', ')}`);
const about = JSON.parse(fs.readFileSync(`${HOME}/maps/${score.creature}_body.json`, 'utf8')), { bones } = about, S = (score.creature === 'coil' ? slid : swum)(about, score), { rate, time } = S, n = Math.round(time * rate) + 1, F = Array.from({ length: n }, (_, i) => S.frame(i / rate)), nb = bones.length, len = (v) => Math.hypot(...v), sub = (a, b) => a.map((v, i) => v - b[i]);
cleared(fs, `${HOME}/maps/${score.creature}_solid.json`, about, F, rate, say, 0.25);
const P = (s, b) => F[s].J[b], turnOf = (a, b) => { let t = 0; a = a.turn ?? a; b = b.turn ?? b; for (let k = 0; k < 9; k++) t += a[k] * b[k]; return Math.acos(Math.max(-1, Math.min(1, (t - 1) / 2))); };
// How it goes: its speed, what pushes it, how sharply it bends and how quickly any of it turns.
let fast = [0, 0], hard = [0, 0], bent = [0, 0, ''], spun = [0, 0, ''], jerk = [0, 0, ''];
for (let s = 2; s + 2 < n; s++) {
    const mid = S.of.loin, v = len(sub(P(s + 1, mid), P(s - 1, mid))) * rate / 2, a = len(P(s + 1, mid).map((c, k) => c - 2 * P(s, mid)[k] + P(s - 1, mid)[k])) * rate * rate; if (v > fast[0]) fast = [v, s / rate]; if (a > hard[0]) hard = [a, s / rate];
    for (const [i, b] of S.spine.entries()) { if (i) { const q = turnOf(F[s].M[b], F[s].M[S.spine[i - 1]]); if (q > bent[0]) bent = [q, s / rate, bones[b].name]; } }
    for (let b = 0; b < nb; b++) { const w = turnOf(F[s + 1].M[b], F[s - 1].M[b]) * rate / 2; if (w > spun[0]) spun = [w, s / rate, bones[b].name]; const j = len([0, 1, 2].map((k) => F[s + 1].M[b][3 * k + 2] - 2 * F[s].M[b][3 * k + 2] + F[s - 1].M[b][3 * k + 2])) * rate * rate; if (j > jerk[0]) jerk = [j, s / rate, bones[b].name]; }
}
say(`it goes ${fast[0].toFixed(2)} m/s at most, at ${fast[1].toFixed(1)}; pushed ${(hard[0] / 9.81).toFixed(2)} g at ${hard[1].toFixed(1)}`); if (hard[0] > 12) fail('nothing could push it so');
say(`its body bends most at ${bent[2]}: ${(bent[0] * 57.3).toFixed(0)} deg at ${bent[1].toFixed(1)}`); if (bent[0] > (S.far ? 0.68 : 0.5)) fail('its body is folded');
say(`turns quickest: ${bones.length && spun[2]} ${spun[0].toFixed(1)} rad/s at ${spun[1].toFixed(1)}; starts quickest: ${jerk[2]} ${jerk[0].toFixed(0)} rad/s2 at ${jerk[1].toFixed(1)}`); if (spun[0] > (S.far ? 12 : 6)) fail('something whips round'); if (jerk[0] > (S.far ? 220 : 60)) /* (one that strikes is let) */ fail('something starts with a jerk');
// Its fins stay out of its body: how near each joint of them comes to its middle line, across it.
let near = [9, 0, '']; for (let s = 0; s < n; s++) for (const leg of about.legs) for (let k = 2; k < 4; k++) { const b = leg.bone + k, M = F[s].M[bones[leg.bone].parent], d = sub(P(s, b), P(s, bones[leg.bone].parent)), x = (M[0] * d[0] + M[3] * d[1] + M[6] * d[2]) * leg.side, y = M[1] * d[0] + M[4] * d[1] + M[7] * d[2], r = Math.hypot(x, y) - (x < 0 ? 9 : 0); if (r < near[0]) near = [r, s / rate, bones[b].name]; }
say(`its fins come to ${(100 * near[0]).toFixed(0)} cm of its middle line, at ${near[1].toFixed(1)} (${near[2]})`); if (near[0] < 0.28) fail('a fin goes through its body');
// (One that goes on the ground: none of it under it, and no part of it through another.)
if (S.far) { let low = [9, 0, ''], tight = [9, 0, '', '']; for (let s = 0; s < n; s += 3) for (const [i, b] of S.spine.entries()) { const p = P(s, b), g = p[1] - S.thick(S.far[i]); if (g < low[0]) low = [g, s / rate, bones[b].name]; for (let j = i + 4; j < S.spine.length; j++) { const q = P(s, S.spine[j]), d = len(sub(p, q)) - S.thick(S.far[i]) - S.thick(S.far[j]); if (d < tight[0]) tight = [d, s / rate, bones[b].name, bones[S.spine[j]].name]; } }
    say(`it comes to ${(100 * low[0]).toFixed(1)} cm of the ground at ${low[1].toFixed(1)} (${low[2]}); nearest itself ${(100 * tight[0]).toFixed(0)} cm at ${tight[1].toFixed(1)} (${tight[2]}, ${tight[3]})`); if (low[0] < -0.02) fail('it goes into the ground'); if (tight[0] < -0.02) fail('it goes through itself'); }
// (`tell`: where its head is then and which way it faces, for who is to meet it.)
for (const t of score.tell ?? []) { const b = bones.findIndex((q) => q.name === 'head'), s = Math.min(n - 1, Math.round(t * rate)), M = F[s].M[b]; say(`its head at ${t}: ${P(s, b).map((v) => v.toFixed(2)).join(', ')}, facing ${Math.atan2(M[2], M[8]).toFixed(2)}`); }
let off = 0; for (let s = 0; s < n; s += 5) for (const [i, b] of bones.entries()) if (b.parent >= 0 && i) off = Math.max(off, Math.abs(len(sub(P(s, i), P(s, b.parent))) - len(sub(b.at, bones[b.parent].at)))); say(`its bones keep their length to ${(100 * off).toFixed(1)} cm`); if (off > 0.01) fail('a bone is drawn out');
say(fails.length ? `${fails.length} FAILED` : 'ALL PASSED');
const life = F[0].life.length, wide = 16 * nb + 4 + 4 + 5 + life, all = new Float32Array(wide * n); for (const [s, f] of F.entries()) { all.set(f.at, wide * s); all.set([...f.pulls, ...f.where, 1, 0, 0, 0, 0, ...f.life], wide * s + 16 * nb); }
fs.mkdirSync(`${HOME}/viewer/gone`, { recursive: true }); fs.writeFileSync(`${HOME}/viewer/gone/${name}.bin`, new Uint8Array(all.buffer)); fs.writeFileSync(`${HOME}/viewer/gone/${name}.json`, JSON.stringify({ time, rate, steps: n, wide, legs: 4, names: bones.map((b) => b.name), over: [], marks: score.marks, scale: 1, wings: true, life }));
if (picture) {
    const N = 24, cols = 6, w = 320, h = 240, k = document.createElement('canvas'); k.width = w * cols; k.height = h * N / cols; const x = k.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, k.width, k.height);
    for (let f = 0; f < N; f++) { const s = Math.min(n - 1, Math.round(time * f / (N - 1) * rate)), ox = (f % cols) * w + w / 2, oy = Math.floor(f / cols) * h + h / 2, c = P(s, S.of.loin), q = (p) => [ox - 75 * (p[2] - c[2]) - 22 * (p[0] - c[0]), oy - 75 * (p[1] - c[1]) + 16 * (p[0] - c[0])]; x.strokeStyle = '#8bd'; x.beginPath(); x.moveTo(ox - w / 2, oy + 75 * c[1]); x.lineTo(ox + w / 2, oy + 75 * c[1]); x.stroke(); for (const [i, b] of bones.entries()) if (b.parent >= 0 && i) { const m = /^leg(\d)/.exec(b.name); x.strokeStyle = m ? (about.legs[m[1]].side > 0 ? '#c33' : '#36c') : '#222'; x.lineWidth = m ? 2 : 4; x.beginPath(); x.moveTo(...q(P(s, b.parent))); x.lineTo(...q(P(s, i))); x.stroke(); } x.fillStyle = '#222'; x.font = '14px sans-serif'; x.fillText(`${(s / rate).toFixed(1)} s`, ox - w / 2 + 8, oy - h / 2 + 18); }
    document.body.append(k); flush(); fs.writeFileSync(picture, Buffer.from(k.toDataURL('image/png').split(',')[1], 'base64'));
}
