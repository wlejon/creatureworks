// Judges a courting: each bird alone.   bro-headless --no-gpu <app> judge/judgecourt.js -- <court> <0 | 1>
import { BIRD } from "../bodies/birds.js"; import { judge } from "../motion/perch.js"; import { COURT } from "../motion/court.js";
const [name, which] = bro.app.argv, spec = COURT[name], k = Number(which), say = (s) => console.log(`COURSE ${spec.birds[k]}: ${s}`), fails = judge(BIRD[spec.birds[k]](), { ...spec[k ? 'she' : 'he'], time: spec.time, once: spec.once }, say);
say(fails.length ? `${fails.length} FAILED` : 'ALL PASSED');
