// Finds how two stags' antlers sit in each other: how far apart their heads are, how far to the side, how low their noses and how tilted,
// so that several limbs bear and none goes through another. Also where the stag's crown is, for his antlers to stand on.
//   bro-headless --no-gpu --grant files <app> judge/lock.js -- <home>
import { antlers, meeting, turned } from "../bodies/antlers.js";
const fs = require('fs'), [HOME] = bro.app.argv, t0 = Date.now();
const about = JSON.parse(fs.readFileSync(`${HOME}/viewer/worn/stag.json`, 'utf8')), raw = fs.readFileSync(`${HOME}/viewer/worn/stag.bin`), P = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + 4 * about.lists.place[1])), head = about.bones.find(([n]) => n === 'head')[1];
{ for (const z of [-0.06, -0.03, 0, 0.03, 0.06, 0.1, 0.15, 0.25, 0.3]) { let top = -9; for (let i = 0; i < P.length; i += 4) if (Math.abs(Math.abs(P[i]) - 0.032) < 0.012 && Math.abs(P[i + 2] - head[2] - z) < 0.012 && P[i + 1] < head[1] + 0.16) top = Math.max(top, P[i + 1] - head[1]); console.log(`LOCK his head's top ${z} ahead of its joint: ${top.toFixed(3)} over it`); } }
const all = antlers().map((l) => ({ line: l.line.filter((_, i) => i % 2 === 0 || i === l.line.length - 1), r: l.r.filter((_, i) => i % 2 === 0 || i === l.r.length - 1) })), seen = [];
const put = (w) => all.map((l) => ({ line: l.line.map((p) => turned(p, w)), r: l.r }));
const score = (nose, roll, side, yaw, gap) => meeting(put({ nose, roll, yaw, at: [side, 0, -gap / 2] }), put({ nose, roll, yaw: yaw + Math.PI, at: [-side, 0, gap / 2] }));
for (const nose of [0.75, 0.9, 1.05]) for (const roll of [-0.2, -0.1, 0, 0.1, 0.2]) for (const side of [-0.06, -0.03, 0, 0.03, 0.06]) for (const yaw of [-0.12, 0, 0.12]) {
    // (Pushed together from apart till they meet.)
    let gap = 1.2, last = null; for (; gap > 0.3; gap -= 0.02) { const m = score(nose, roll, side, yaw, gap); if (m.deep > 0.006) break; last = [gap, m]; }
    if (last) seen.push([last[0], last[1].touch, last[1].deep, nose, roll, side, yaw]);
    if (Date.now() - t0 > 55000) break;
}
seen.sort((a, b) => a[0] - b[0]); for (const s of seen.slice(0, 12)) console.log(`LOCK ${s[0].toFixed(2)} m between their heads, ${s[1]} limbs touching, ${(1000 * s[2]).toFixed(0)} mm deep: nose ${s[3]}, roll ${s[4]}, side ${s[5]}, yaw ${s[6]}`);
console.log(`LOCK ${seen.length} ways in ${Date.now() - t0} ms`);
