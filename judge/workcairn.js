// Works out what the one of stones does (cairns.js, cairn.js), measures it, and keeps it for the viewer (viewer/stones.js): viewer/gone/<name>.json and .bin.
//   bro-headless --no-gpu --grant files <app> judge/workcairn.js -- <home> <name>      (tools/judge_all.sh cairn_...)
import { heaped, STONES, OF } from "../motion/cairn.js"; import { CAIRNS } from "../acts/cairns.js"; import { CAIRNPAIR } from "../motion/cairnpair.js";
const fs = require('fs'), [HOME, name] = bro.app.argv, ALL = { ...CAIRNS, ...CAIRNPAIR };
// (One made by another's hands: where that one's right palm is, as it was kept.)
const after = (by, made) => { const K = JSON.parse(fs.readFileSync(`${HOME}/viewer/gone/${by}.json`, 'utf8')), raw = fs.readFileSync(`${HOME}/viewer/gone/${by}.bin`), P = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength), 0, 7 * K.n * K.steps); return made((t) => { const f = Math.max(0, Math.min(K.steps - 1.001, t * K.rate)), s = Math.floor(f), o = 7 * (s * K.n + OF.rpalm); return [0, 1, 2].map((e) => P[o + e] + (P[o + e + 7 * K.n] - P[o + e]) * (f - s)); }); };
const score = ALL[name]?.after ? after(ALL[name].after, ALL[name].made) : ALL[name], say = (s) => console.log(`COURSE ${s}`), fails = [], fail = (s) => { fails.push(s); say(`FAIL ${s}`); };
if (!score) throw new Error(`it does no ${name}: ${Object.keys(CAIRNS).join(', ')}`);
const began = Date.now(), O = heaped(score), { n, steps, rate, P, W, hits, said } = O; say(`${score.time} s, ${n} stones, worked out in ${Date.now() - began} ms; ${hits.length} knocks`);
for (let i = 0; i < P.length; i++) if (!Number.isFinite(P[i])) { fail('something is no number'); break; }
let far = 0, deep = [0, 0, '']; const home = new Array(n).fill(-1); for (let s = 0; s < steps; s++) for (let i = 0; i < n; i++) { const o = 7 * (s * n + i); far = Math.max(far, Math.hypot(P[o], P[o + 2])); const low = P[o + 1]; if (low < deep[0]) deep = [low, s / rate, STONES[i].name]; }
say(`a stone held is at most ${(100 * said.off[0]).toFixed(1)} cm from its place (${said.off[2]}, ${said.off[1].toFixed(1)} s); fastest ${said.fast[0].toFixed(1)} m/s (${said.fast[2]}, ${said.fast[1].toFixed(2)} s); furthest ${far.toFixed(1)} m out`);
say(`come home: ${hits.filter((h) => !h.falls).map((h) => `${STONES[h.who].name} ${h.t.toFixed(1)}`).slice(0, 60).join(', ')}`);
if (far > 5) fail('a stone is lost'); if (deep[0] < -0.02) fail(`${deep[2]} is in the ground at ${deep[1].toFixed(1)} s`); if (said.off[0] > 0.3) fail('a stone is not where it is held');
const last = 7 * (steps - 1) * n, loose = STONES.filter((s, i) => W[(steps - 1) * n + i] < 0.9).map((s) => s.name); if (loose.length) say(`not held at the end: ${loose.join(', ')}`);
fs.writeFileSync(`${HOME}/viewer/gone/${name}.bin`, Buffer.concat([Buffer.from(P.buffer), Buffer.from(W.buffer)])); fs.writeFileSync(`${HOME}/viewer/gone/${name}.json`, JSON.stringify({ time: score.time, rate, n, steps, hits }));
say(fails.length ? `${fails.length} FAILED` : 'ALL PASSED');
