// Judges a hunt: how near the bird comes to what it is after.   bro-headless --no-gpu --grant files <app> judge/judgehunt.js -- <home> <hunt>
import { BIRD } from "../bodies/birds.js"; import { trip } from "../motion/trip.js"; import { TRIP } from "../acts/tripspecs.js"; import { HUNT, judgeHunt } from "../motion/hunt.js";
const fs = require('fs'), [HOME, name] = bro.app.argv, hunt = HUNT[name], body = BIRD[hunt.bird](), say = (s) => console.log(`HUNT ${name}: ${s}`);
const about = JSON.parse(fs.readFileSync(`${HOME}/viewer/gone/${hunt.prey}.json`, 'utf8')), raw = fs.readFileSync(`${HOME}/viewer/gone/${hunt.prey}.bin`), all = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength)), nb = about.names.length, o = 16 * nb + about.legs;
const row = (t) => about.wide * Math.max(0, Math.min(about.steps - 1, Math.round(t * about.rate))), where = (t) => Array.from(all.subarray(row(t) + o, row(t) + o + 4));
// (Its tail aside: that may be brushed.)
const bones = (t) => { const a = row(t), w = where(t); return about.names.flatMap((n, i) => (n.startsWith('tail') || n.startsWith('ear') ? [] : [[all[a + 16 * i + 12] + w[0], all[a + 16 * i + 13], all[a + 16 * i + 14] + w[2]]])); };
const fails = judgeHunt(body, trip(body, TRIP[hunt.flight]), hunt, { time: about.time, where, bones }, about.scale, say);
say(fails.length ? `${fails.length} FAILED` : 'ALL PASSED');
