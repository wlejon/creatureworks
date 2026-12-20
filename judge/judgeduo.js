// Judges two birds over one thing: each alone, then together.   bro-headless --no-gpu <app> judge/judgeduo.js -- <duo> <a | b | both>
import { BIRD } from "../bodies/birds.js"; import { judge } from "../motion/perch.js"; import { DUO, duo, judgeDuo } from "../motion/duo.js";
const [name, which] = bro.app.argv, spec = DUO[name](), body = BIRD[spec.birds](), say = (s) => console.log(`DUO ${which}: ${s}`);
const fails = which === 'both' ? judgeDuo(body, spec, say) : judge(body, { ...spec[which], holds: (() => { let F = null; return (t) => (F ??= duo(body, spec).birds[which === 'a' ? 0 : 1].holds)?.(t); })() }, say);
say(fails.length ? `${fails.length} FAILED` : 'ALL PASSED');
