// The glider's flight in numbers, from when it leaves:  . tools/env.sh; cpu 60 judge/tellflight.js $H [to (s)] [each (s)]
import { flown } from "../acts/cliffcourse.js";
const [, to = '14', each = '0.25'] = bro.app.argv, { F, T, nose, wings } = flown(), deg = (v) => (57.3 * v).toFixed(0).padStart(4);
console.log(`COURSE ${T.toFixed(2)} s, missed ${F.missed.map((v) => v.toFixed(3))}`);
for (let t = 0; t <= Math.min(T, +to); t += +each) { const p = F.at(t), v = F.go(t), q = F.set(t), g = Math.hypot(...F.feels(t)) / 9.81; console.log(`COURSE ${t.toFixed(2)} at ${p.map((c) => c.toFixed(1)).join(' ')}; ${q.V.toFixed(1)} m/s, going up ${deg(Math.asin(v[1] / Math.hypot(...v)))}, nose ${deg(-nose(t))}, feels ${g.toFixed(2)} g, set ${q.cl.toFixed(2)}, beat ${q.beat.toFixed(1)}; wings ${wings(t).map((c) => c.toFixed(2)).join(' ')}`); }
