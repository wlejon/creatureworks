// What each foot pushes over a stretch of a course, in its own weights: up, and along the way it goes.
//   bro-headless --no-gpu --grant files <app> judge/pushes.js -- <home> <course> <body> <from> <until> <each>
import { course } from "../motion/course.js"; import { COURSE } from "../acts/courses.js"; import { ownCourse } from "../acts/load.js";
const fs = require('fs'), [HOME, name, of, a, b, each] = bro.app.argv, body = JSON.parse(fs.readFileSync(`${HOME}/maps/${of}_body.json`, 'utf8')), plan = (COURSE[name] ?? await ownCourse(name))(body); plan.prepare(body); if (plan.part) Object.assign(plan, plan.part);
const c = course(body, plan), G = plan.gravity ?? 9.81, f = (v, n = 1) => v.toFixed(n).padStart(6);
// (Where each foot stands from its body's middle, as that is turned: ahead and to its own side, as it lands and as it leaves.)
const from = (s, t) => { const p = s.go(t), [x, , z, yaw] = c.where(t), X = p[0] - x, Z = p[2] - z, C = Math.cos(yaw), Q = Math.sin(yaw); return `${f(Q * X + C * Z, 2)} ahead ${f((C * X - Q * Z) * body.legs[s.leg].side, 2)} out`; };
for (const s of c.F) if (s.off > +a && s.on < +b) console.log(`PUSH leg ${s.leg}: ${s.on.toFixed(3)} to ${s.off.toFixed(3)}: ${from(s, s.on)}, then ${from(s, s.off)}`);
for (let t = +a; t < +b; t += +each) {
    const s = Math.round((t - c.from) * c.rate), q = [0, 1, 2, 3].map((l) => { let y = 0, z = 0, on = false; for (const [i, g] of c.F.entries()) if (g.leg === l && g.on <= t && g.off >= t) { on = true; y += c.pushes[i][1][s]; z += c.pushes[i][2][s]; } return on ? `${f(y / G)},${f(z / G)}` : '             '; });
    console.log(`PUSH ${t.toFixed(3)} y ${f(c.C[1][s], 2)} z ${f(c.C[2][s], 2)} (${f(c.want[2][s], 2)}) low ${f(c.lowered[s], 2)} pitch ${f(57.3 * c.pitch[s], 0)} | ${q.join(' | ')}`);
}
