// Judges a bird's flights from place to place.   bro-headless --no-gpu <app> judge/judgetrip.js -- <creature, or creature_flight>
import { BIRD } from "../bodies/birds.js"; import { judge, trip } from "../motion/trip.js"; import { TRIP } from "../acts/tripspecs.js";
const [name] = bro.app.argv, body = BIRD[name.split('_')[0]](), spec = TRIP[name], say = (s) => console.log(`FLY ${name}: ${s}`), fails = judge(body, spec, say);
const F = trip(body, spec);
if (F.carried) {
    // What it carries: never through the ground once it is up, and taken with no jump.
    const f = F.flights.find((g) => g.via), s = f.leave + f.via.at; let low = [9], jump = [0], was = F.carried(s - 0.01);
    for (let t = s; t < F.time; t += 0.01) { const c = F.carried(t), d = Math.hypot(c.at[1] - was.at[1], c.at[2] - was.at[2]) * 100; was = c; if (d > jump[0]) jump = [d, t - s]; for (const e of [-0.55, 0.55]) { const y = c.at[1] - e * Math.sin(c.tip); if (y < low[0]) low = [y, t - s, e]; } }
    say(`seizes at ${s.toFixed(2)} s; its load is moved at up to ${jump[0].toFixed(1)} m/s (${jump[1].toFixed(2)} s after) and comes to ${(100 * low[0]).toFixed(0)} cm of the ground (${low[1].toFixed(2)} s after)`);
    if (jump[0] > 14) { fails.push(1); say('FAIL its load jumps'); } if (low[0] < -0.03) { fails.push(1); say('FAIL its load goes into the ground'); }
    for (const t of [s - 0.4, s - 0.1, s, s + 0.3, s + 0.8, s + 1.6, s + 3]) say(`at ${(t - s).toFixed(1)}: ${F.read.y(t).toFixed(2)} m up, slopes ${F.read.nose(t).toFixed(0)}, pushes ${Math.hypot(F.read.fy(t), F.read.fz(t)).toFixed(2)} of its weight`);
}
say(fails.length ? `${fails.length} FAILED` : 'ALL PASSED');
