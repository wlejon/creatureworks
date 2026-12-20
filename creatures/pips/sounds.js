// The pips: a peep whenever a bill is opened for it, each in its own voice; a pat where one lands.
// (Working a crowd out takes seconds: what it says is kept by its act, and worked out again when that has changed.)
import { PIPS } from "../../acts/pipacts.js";
import { crowded, SAYS, WIDE } from "../../motion/pips.js";
import { clamp, some } from "../../sound/kit.js";
const fs = require('fs');
function peeped(act, { ground, pipe, tread }) {
    const { S, n, steps, rate } = crowded(act), all = [];
    for (let i = 0; i < n; i++) {
        const own = 1 + 0.16 * (some(i) - 0.5) + (i === 0 ? 0.1 : 0); let was = 0, down = 0, last = -1;
        for (let s = 1; s < steps; s++) {
            const o = WIDE * (s * n + i), t = s / rate, g = S[o + SAYS.gape], fell = (S[o - WIDE * n + 1] - S[o + 1]) * rate, side = clamp(0.28 * S[o + SAYS.x], -0.7, 0.7);
            if (g > 0.3 && was <= 0.3 && t - last > 0.14) { const k = some(i + Math.round(7 * t)), f = 2900 * own * (0.94 + 0.12 * k), long = 0.11 + 0.05 * k; all.push({ at: t, graph: pipe({ long, f: [[0, f], [0.005, f * 1.34, 0.35 * long], [0.4 * long, f * 1.02, 0.55 * long]], a: [[0, 0], [0.002, 1, 0.02], [0.3 * long, 0, 0.6 * long]], second: 0.22, air: 0.12 }), gain: (n > 4 ? 0.07 : 0.11), pan: side, seed: 1 + i }); last = t; }
            if (down > 0.7 && fell < 0.25 * down) { all.push({ at: t, graph: tread(0.03, ground, { hard: 0.6 }), gain: 0.06 * clamp(down, 0.5, 3), pan: side, seed: 1 + ((i + Math.round(9 * t)) % 9) }); down = 0; } else down = fell > 0 ? Math.max(down, fell) : fell < -0.2 ? 0 : down; was = g;
        }
    }
    // (A crowd of them is not to be a siren: no more than so many at once.)
    all.sort((a, b) => a.at - b.at); const kept = []; for (const e of all) if (kept.filter((k) => e.at - k.at < 0.07).length < 4) kept.push(e); return kept;
}
export const SOUNDS = Object.fromEntries(Object.entries(PIPS).map(([name, act]) => [name, (time, kit) => {
    const path = kit.home && `${kit.home}/viewer/gone/${name}.said.json`, key = [...`${kit.ground} ${kit.tread} ${JSON.stringify(act)}`].reduce((h, c) => (31 * h + c.charCodeAt(0)) >>> 0, 7); if (path && fs.existsSync(path)) { const was = JSON.parse(fs.readFileSync(path, 'utf8')); if (was.key === key) return was.said; }
    const said = peeped(act, kit); if (path) fs.writeFileSync(path, JSON.stringify({ key, said })); return said;
}]));
