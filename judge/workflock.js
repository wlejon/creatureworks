// Works out a murmuration (motion/flock.js), measures it and keeps it for the viewer:  bro-headless --no-gpu <app> judge/workflock.js -- <home> <name>      (tools/judge_all.sh flock_...)
import { flocked, FLOCKS } from "../motion/flock.js";
const fs = require('fs'), [HOME, name] = bro.app.argv, say = (s) => console.log(`COURSE ${s}`), fails = [], fail = (s) => { fails.push(s); say(`FAIL ${s}`); }, began = Date.now(), F = flocked(FLOCKS[name]), { stats: q } = F;
say(`${F.N} birds, ${F.time} s, worked out in ${Date.now() - began} ms; fastest ${q.fastest.toFixed(1)} m/s; two come to ${(100 * q.nearest).toFixed(0)} cm; the falcon to ${q.hawkNear.toFixed(2)} m, through ${q.hit}; lowest ${q.lowest.toFixed(2)} m; ${q.left} never down`);
say(F.spread.map(([t, c, x, y, z, a, b, d]) => `${t.toFixed(0)}s ${c} @${x.toFixed(0)},${y.toFixed(0)},${z.toFixed(0)} ±${a.toFixed(1)},${b.toFixed(1)},${d.toFixed(1)}`).join(' | '));
if (q.hit) fail('she has gone through one'); if (q.fastest > 24) fail('one is faster than it can be'); if (q.left) fail('some are never down');
fs.writeFileSync(`${HOME}/viewer/gone/${name}.bin`, new Uint8Array(F.frames.buffer)); fs.writeFileSync(`${HOME}/viewer/gone/${name}.json`, JSON.stringify({ N: F.N, steps: F.steps, rate: F.rate, time: F.time }));
say(fails.length ? `${fails.length} FAILED` : 'ALL PASSED');
