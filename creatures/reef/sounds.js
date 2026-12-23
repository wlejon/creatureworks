// The reef goes through water: it is heard to push it aside, and its arms come down on the sand. A shell it finds (marks.shell):
// knocked, taken up, put on, set down; the feet of who lives in it.
import { clamp, some } from "../../sound/kit.js";
import { struckBy } from "../../sound/handled.js";
import { waded } from "../../sound/touched.js";
function goes(score, time, { tread, ground }, pan) {
    const out = []; for (const [i, p] of (score.place ?? []).entries()) {
        if (!i) continue; const q = score.place[i - 1], from = Math.max(0, q[0]), long = Math.min(p[0], time) - from, far = Math.hypot(p[1] - q[1], p[2] - q[2]), v = far / (p[0] - q[0]); if (far < 0.05 || long < 0.2) continue; const each = clamp(0.3 / v, 0.18, 0.7);
        // (Itself, a hand and a half across; it sets off and stops, and goes fastest between.)
        out.push(waded({ t: from, at: [0, 0, 0], wide: 0.25, deep: 0.2, long, speed: Array.from({ length: 24 }, (_, k) => 1.5 * v * Math.sin(Math.PI * (k + 0.5) / 24) ** 0.5) }, 1 + i, 'the water it goes through', pan));
        for (let t = q[0] + 0.1, k = 0; t < from + long - 0.1; t += each * (0.7 + 0.6 * some(k + i)), k++) if (t >= 0) out.push({ at: t, graph: tread(0.02, ground, { hard: 0.6 }), pan: pan + 0.2 * Math.sin(3 * k), seed: 1 + (5 * k) % 17 });
    }
    return out;
}
/** The shell is a hundred grams of what is as hard as rock; who lives in it has feet of a gram. */
function shell({ about }, pan) {
    const S = about.marks?.shell, time = about.time, out = []; if (!S) return out; const knock = (at, mass, speed, seed) => out.push(struckBy('rock', { mass, speed, soft: 0.0003, wide: 0.1 * mass ** (1 / 3) }, { at, pan, seed, of: 'its shell' }));
    for (const [i, t] of S.rocks.entries()) knock(t, 0.1, 0.6, 1 + i); for (const [i, h] of S.holds.entries()) knock(h.t + 0.6 * h.over, 0.1, 0.3, 5 + i); for (const t of [14.85, 15.09, 15.33, 15.57]) if (t < time) knock(t, 0.05, 0.3, 9);
    const w = S.walk; for (let t = w[0][0], i = 0; t < time - 0.4; t += 0.075, i++) if (t < w[1][0] || t > w[2][0]) knock(t, 0.001, 0.3, 1 + i % 4);
    return out.filter((e) => e.at < time - 0.2);
}
export const also = (act, kit) => [...(kit.score ? goes(kit.score, kit.time, kit, kit.pan ?? 0) : []), ...(kit.kept ? shell(kit.kept, kit.pan ?? 0) : [])];
