// A mane worked out as it goes (mane.js's swinging), judged and pictured:  bro-headless . viewer/ridden.js -- [its skin: horse, horse_mid, horse_far] [out dir]
//   held against the kept one at a steady gallop; then ridden round at a changing speed; then set down far off. What a step costs.
import { furred, gaited } from "../lib/look/furred.js";
import { mane, swinging } from "./mane.js";
import { HOME as BASE } from "../tools/home.js";
const fs = require('fs'), [skin = 'horse', out] = bro.app.argv, read = (f) => fs.readFileSync(`${BASE}/${f}`, 'utf8'), say = (s) => console.log(`RIDDEN ${s}`);
if (!waitUntil(() => globalThis.viewer?.failed || globalThis.viewer?.shown, 12000)) throw new Error('RIDDEN FAIL: no viewer');
const { scene, cam } = viewer; viewer.play(false); viewer.show(viewer.picks.find((p) => p.c.id === 'horse').c, 'Walk'); if (!waitUntil(() => !viewer.waiting && viewer.shown.act === 'Walk', 12000)) throw new Error('RIDDEN FAIL: not shown');
viewer.shown.move?.(0, -50, 0); viewer.shown.draw = () => {}; for (const e of ['side', 'bar']) document.getElementById(e).style.display = 'none';
for (const n of scene.root?.children ?? []) if (n.name === 'mane') n.visible = false;
const kept = JSON.parse(read('maps/horse_solid.json')), FUR = { carry: read('lib/look/carry.bk'), hook: read('lib/look/furred.bk') }, gait = (n) => JSON.parse(read(`maps/gait/horse_${n}.json`)), worn = furred(scene, `${BASE}/viewer/worn`, skin, FUR);
const body = gaited(worn, gait('gallop')), live = swinging(scene, read, kept), G = live.guides, N = 10, V = body.long / body.time; let wrong = 0; const bad = (s) => { wrong++; say(`FAIL ${s}`); };
// --- steady, against the kept one ---
const loop = mane(scene, read, kept, { pose: (u) => ({ at: body.at(u / body.time), by: [0, 0, 0] }), time: body.time, loops: true, wind: [0, 0, -V] });
const round = Math.round(body.time * 60), mean = (f) => { let s = [0, 0, 0], n = 0; for (let g = 0; g < G; g++) { const p = f(g); n++; for (let e = 0; e < 3; e++) s[e] += p[e]; } return s.map((v) => v / n); }; let z = 0, t = 0; const tips = [], took = [];
for (let i = 0; i < 360; i++) { t += 1 / 60; z += V / 60; const now = Date.now(); live.step(1 / 60, body.at(t / body.time), [0, 0, z], 0); took.push(Date.now() - now); if (i >= 360 - 4 * round) tips.push(mean((g) => live.at(g, N - 1).map((v, e) => v - (e === 2 ? z : 0)))); }
const avg = (L) => L.reduce((a, b) => a.map((v, e) => v + b[e] / L.length), [0, 0, 0]), A = avg(tips), B = avg(Array.from({ length: loop.steps - 1 }, (_, i) => mean((g) => loop.at(i, g, N - 1)))), apart = Math.hypot(...A.map((v, e) => v - B[e]));
say(`steady gallop: its ends are at ${A.map((v) => v.toFixed(3))} on the whole, the kept one's at ${B.map((v) => v.toFixed(3))}: ${(100 * apart).toFixed(1)} cm apart`); if (!(apart < 0.06)) bad('it does not hang as the kept one does');
loop.destroy(); took.splice(0, 60); say(`a step at 60 a second: ${(took.reduce((a, b) => a + b) / took.length).toFixed(2)} ms on the whole, the longest ${Math.max(...took)}`);
// --- ridden: from standing to a gallop and back, round a bend, at uneven frames ---
const stride = { walk: gait('walk'), gallop: gait('gallop') }; let yaw = 0, x = 0, phase = 0, long = 0, off = 0;
const picture = (name, side = 1.1) => { if (!out) return; const a = yaw + side, d = 4.2; cam.pivot = [x, 1.15, z]; cam.pos = [x + d * Math.sin(a), 1.6, z + d * Math.cos(a)]; const s = Math.sin(a / 2), c = Math.cos(a / 2), p = -0.107 / 2; cam.rot = [c * Math.sin(p), s * Math.cos(p), -s * Math.sin(p), c * Math.cos(p)]; for (let i = 0; i < 3; i++) { advanceTime(1000 / 60); flush(); } screenshot(`${out}/ridden_${name}.png`); };
const checks = () => { for (let g = 0; g < G; g++) for (let k = 1; k < N; k++) { const p = live.at(g, k), q = live.at(g, k - 1), l = Math.hypot(...p.map((v, e) => v - q[e])); if (!(l < 9)) return bad('a place that is no number'); long = Math.max(long, l / (kept.hair.sets.flatMap((s) => s.guides)[g].long / (N - 1))); off = Math.max(off, Math.hypot(p[0] - x, p[2] - z)); } };
z = 0; t = 0; live.reset(body.at(0), [0, 0, 0], 0);
for (let i = 0; i < 600; i++) {
    const dt = [1 / 60, 1 / 30, 1 / 120, 1 / 45][i % 4], u = Math.min(1, t / 3) * Math.min(1, Math.max(0, (10 - t) / 2)), speed = 12 * u; t += dt; yaw += dt * (t > 4 ? 0.9 : 0); x += Math.sin(yaw) * speed * dt; z += Math.cos(yaw) * speed * dt; phase += speed * dt / body.long;
    const at = body.at(phase); worn.pose(Float32Array.from(at), [0.4, 0.4, 0.4, 0.4], undefined, t); worn.move(x, 0, z, yaw); live.step(dt, at, [x, 0, z], yaw); checks(); if (i === 90) picture('off'); if (i === 300) { picture('turning'); picture('turning_far', 1.1 + Math.PI); } if (t > 12) break;
}
picture('still'); say(`ridden: drawn out to ${long.toFixed(2)} of its length at most, never more than ${off.toFixed(2)} m from its middle`); if (long > 1.11) bad('it is drawn out'); if (off > 2.6) bad('it is left behind');
// --- set down far off ---
const was = Array.from({ length: G }, (_, g) => live.at(g, N - 1).map((v, e) => v - [x, 0, z][e])); x += 900; z -= 400; live.step(1 / 60, body.at(phase), [x, 0, z], yaw); const gone = Math.max(...was.map((w, g) => Math.hypot(...live.at(g, N - 1).map((v, e) => v - [x, 0, z][e] - w[e])))); say(`set down 985 m off: its ends moved ${(100 * gone).toFixed(1)} cm on it`); if (!(gone < 0.02)) bad('it did not go with it');
say(wrong ? `${wrong} FAILED` : 'ALL PASSED');
