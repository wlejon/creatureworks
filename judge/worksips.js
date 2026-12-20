// Measures a hummingbird at its flowers (motion/sips.js): bro-headless --no-gpu <app> judge/worksips.js -- <home> <name>      (tools/judge_all.sh hummingbird_...)
import { BIRD } from "../bodies/birds.js"; import { app } from "../motion/gait.js"; import { CANE, TUBE, blossom, sipping } from "../motion/sips.js";const [, name] = bro.app.argv, say = (s) => console.log(`COURSE ${s}`), body = BIRD.hummingbird(), F = sipping(body, name), fails = [], fail = (s) => { fails.push(s); say(`FAIL ${s}`); }, RAD = Math.PI / 180;
const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.hypot(...a), add = (a, b, k = 1) => a.map((v, i) => v + k * b[i]), ix = F.index, { rig } = body, r1 = (v) => (100 * v).toFixed(1);
/** How wide a flower is inside, this far from its root. */
const wide = (z, open) => { let r = 9; for (let v = 0; v <= 1; v += 0.02) for (const u of [0, 0.31]) { const p = blossom(u, v, open); if (Math.abs(p[2] - z) < 0.03) r = Math.min(r, Math.hypot(p[0], p[1])); } return r; };
let side = [0], deep = F.flowers.map(() => 0), drank = F.flowers.map(() => 0), near = [9], caned = [9], fast = [0], pulls = [0], was = null, was2 = null; const RATE = 240;
for (let s = 0; s < F.time * RATE; s++) {
    const t = s / RATE, p = F.pose(t), h = p.at[ix.head], at = (q) => add(h, app(p.M[ix.head], q)), bill = [0, 0.33, 0.66, 1].map((u) => at(rig.bill.map((v) => v * (0.15 + 0.85 * u))));
    F.flowers.forEach((f, i) => {
        const open = F.open(i, t); for (const q of bill) { const d = sub(q, f.from), z = dot(d, f.way), off = len(sub(d, f.way.map((v) => v * z))); if (z > 0.1 && z < TUBE && off < 0.3) { const over = off - wide(z, open); if (over > side[0]) side = [over, t, i]; } }
        const z = -dot(sub(bill[3], f.throat), f.way); if (len(sub(bill[3], add(f.throat, f.way, -z))) < 0.1) { deep[i] = Math.max(deep[i], z); if (z > 0.15) drank[i] += 1 / RATE; }
        // (Its wings against the flower's tube.)
        for (const k of ['+', '-']) rig.wing.feathers.forEach((w, j) => { if (j % 3) return; const g = ix[`g${k}${j}`] ?? ix[`f${k}${j}`], e = add(p.at[g], app(p.M[g], [0, 0, -(ix[`g${k}${j}`] ? 0.6 : 1) * w.long])), d = sub(e, f.from), z2 = dot(d, f.way); if (z2 > 0 && z2 < TUBE + 0.1) { const c = len(sub(d, f.way.map((v) => v * z2))) - 0.1; if (c < near[0]) near = [c, t, i, `${k}${j}`]; } const c = Math.hypot(e[0], e[2]) - CANE; if (c < caned[0]) caned = [c, t]; });
    });
    const c = p.at[ix.body]; if (was) { const v = len(sub(c, was)) * RATE; if (v > fast[0]) fast = [v, t]; if (was2) { const a = len(add(add(c, was2), was, -2)) * RATE * RATE; if (a > pulls[0]) pulls = [a, t]; } } was2 = was; was = c;
}
// (A metre here is 7 cm of a real one; it goes 10 m/s and turns at 9 g.)
say(`its bill goes ${deep.map(r1).join(', ')} cm down each flower, for ${drank.map((v) => v.toFixed(1)).join(', ')} s; ${r1(side[0])} cm through a side at most${side[0] > 0 ? ` (flower ${side[2]}, ${side[1].toFixed(2)} s)` : ''}`);
say(`its wing tips come within ${r1(near[0])} cm of a flower (${near[2]}, ${near[3]}, ${near[1]?.toFixed(2)} s), ${r1(caned[0])} cm of the cane; it goes ${(0.07 * fast[0]).toFixed(1)} m/s at its size (${fast[1]?.toFixed(2)} s), pulled ${(0.07 * pulls[0] / 9.81).toFixed(1)} g (${pulls[1]?.toFixed(2)} s)`);
if (side[0] > 0.02) fail('its bill goes through the side of a flower'); if (near[0] < 0) fail('its wing goes through a flower'); if (caned[0] < 0.05) fail('its wing hits the cane'); if (pulls[0] * 0.07 > 10 * 9.81) fail('it is thrown about'); if (Math.max(...drank) < 2) fail('it does not drink');
say(fails.length ? `${fails.length} FAILED` : 'ALL PASSED');
