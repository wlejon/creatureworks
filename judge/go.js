// Makes motions from specs.js, judges each (check.js), and draws each as a sheet of
// lines, twelve moments from its side and six from before it.
//   bro-headless --no-gpu <app> judge/go.js -- <dir> <spec> ...     (its body: <dir>/maps/<animal>_body.json)
import { check } from "./check.js";
import { make as crawl } from "../motion/crawl.js";
import { CRAWL } from "../acts/crawlspecs.js";
import { make } from "../motion/gait.js";
import { SPECS as WALK } from "../acts/specs.js"; import { ownAct } from "../acts/load.js";
const fs = require('fs'), SPECS = { ...WALK, ...CRAWL };
for (const a of bro.app.argv.slice(1)) { const n = a.split(':')[0]; SPECS[n] ??= await ownAct('SPECS', n); }   // (a creature's own gaits: its acts.js)
// (A name may carry changes to try: hind_gallop:crouch=0.05,0.follow=0.5 : its own setting, or a leg's.)
const [dir, ...asked] = bro.app.argv, names = asked.map((a) => { const [name, more] = a.split(":"); for (const c of more?.split(",") ?? []) { const [k, v] = c.split("="), [l, f] = k.split("."); if (f) SPECS[name].legs[l][f] = Number(v); else SPECS[name][k] = Number(v); } return name; });
for (const name of names) {
    const body = JSON.parse(fs.readFileSync(`${dir}/maps/${name.split('_')[0]}_body.json`, 'utf8')), spec = SPECS[name], say = (s) => console.log(`GO ${s}`);
    say(`=== ${name}`);
    spec.prepare?.(body);
    const m = (CRAWL[name] ? crawl : make)(body, spec);
    say(`rides ${(100 * m.ride).toFixed(1)} cm from as it stands; a stride of ${m.long.toFixed(2)} m; ${m.short[2] < 0 ? 'every foot reaches' : `leg ${m.short[2]} falls ${(100 * m.short[0]).toFixed(1)} cm short at ${m.short[1].toFixed(2)}`}`);
    const fails = check(body, m, say);
    say(fails.length ? `${fails.length} FAILED` : 'ALL PASSED');
    fs.writeFileSync(`${dir}/maps/gait/${name}.json`, JSON.stringify(m));
    // --- the sheet ---
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], pos = (p, i) => [p.at[16 * i + 12], p.at[16 * i + 13], p.at[16 * i + 14]];
    for (const p of m.steps) for (let i = 0; i < body.bones.length; i++) pos(p, i).forEach((v, k) => { lo[k] = Math.min(lo[k], v); hi[k] = Math.max(hi[k], v); });
    const C = 300, R = 230, k = Math.min(C / (hi[2] - lo[2]), R / (hi[1] - Math.min(0, lo[1]))) * 0.85, px = new Uint8ClampedArray(4 * 6 * C * 3 * R).fill(255);
    const COL = [[220, 30, 30], [20, 160, 60], [235, 130, 180], [30, 150, 220], [200, 120, 0], [130, 60, 200]];
    const line = (a, b, c) => { for (let t = 0; t <= 260; t++) { const x = Math.round(a[0] + (b[0] - a[0]) * t / 260), y = Math.round(a[1] + (b[1] - a[1]) * t / 260); for (const [u, v] of [[0, 0], [1, 0], [0, 1]]) { const o = 4 * ((y + v) * 6 * C + x + u); if (o >= 0 && o < px.length) for (let j = 0; j < 3; j++) px[o + j] = c[j]; } } };
    for (let q = 0; q < 18; q++) {
        const s = q < 12 ? q * m.steps.length / 12 : (q - 12) * m.steps.length / 6, p = m.steps[s], front = q >= 12, ox = (q % 6) * C + C / 2, oy = (Math.floor(q / 6) + 1) * R - 14;
        const at = ([x, y, z]) => (front ? [ox - k * x, oy - k * y] : [ox - k * (z - (lo[2] + hi[2]) / 2), oy - k * y]);
        line([ox - C * 0.46, oy], [ox + C * 0.46, oy], [205, 205, 205]);
        for (let i = 1; i < body.bones.length; i++) { const l = body.legs.findIndex((g) => i >= g.bone && i < g.bone + (g.joints ?? 4)); line(at(pos(p, body.bones[i].parent)), at(pos(p, i)), l < 0 ? [40, 40, 40] : COL[l % 6]); }
        body.legs.forEach((g, l) => line(at(pos(p, g.bone + (g.joints ?? 4) - 1)), at(m.tips[s][l]), COL[l % 6]));
    }
    bro.image.encodePngFile(`${dir}/maps/gait/${name}.png`, px, 6 * C, 3 * R, 4);
}
