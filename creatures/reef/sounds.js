// The reef goes through water: it is heard to push it aside, and its arms come down on the sand. A shell it finds (marks.shell):
// knocked, taken up, put on, set down; the feet of who lives in it.
import { clamp, some } from "../../sound/kit.js";
function waded(score, time, { air, tread, ground }, pan) {
    const out = []; for (const [i, p] of (score.place ?? []).entries()) {
        if (!i) continue; const q = score.place[i - 1], long = Math.min(p[0], time) - q[0], far = Math.hypot(p[1] - q[1], p[2] - q[2]), v = far / (p[0] - q[0]); if (far < 0.05 || long < 0.2) continue; const hz = 260 + 240 * Math.min(1.5, v), each = clamp(0.3 / v, 0.18, 0.7);
        out.push({ at: Math.max(0, q[0]), graph: air({ long, f: [[0, 0.7 * hz], [0.4 * long, hz], [long, 0.7 * hz]], a: [[0, 0], [0.3 * long, 1], [0.7 * long, 0.8], [long, 0]], q: 0.6 }), gain: clamp(0.1 + 0.2 * v, 0, 0.35), pan, seed: 1 + i });
        for (let t = q[0] + 0.1, k = 0; t < q[0] + long - 0.1; t += each * (0.7 + 0.6 * some(k + i)), k++) if (t >= 0) out.push({ at: t, graph: tread(0.02, ground, { hard: 0.6 }), gain: 0.1, pan: pan + 0.2 * Math.sin(3 * k), seed: 1 + (5 * k) % 17 });
    }
    return out;
}
function shell({ about }, { struck }, pan) {
    const S = about.marks?.shell, time = about.time, out = []; if (!S) return out; const knock = (at, f, gain, seed) => out.push({ at, graph: struck({ freq: f, hard: 0.003, modes: [[1, 0.09, 1], [2.3, 0.05, 0.6], [3.9, 0.03, 0.4], [6.4, 0.014, 0.25]] }), gain, pan, seed });
    for (const [i, t] of S.rocks.entries()) knock(t, 620 + 40 * i, 0.7, 1 + i); for (const [i, h] of S.holds.entries()) knock(h.t + 0.6 * h.over, 480, 0.45, 5 + i); for (const t of [14.85, 15.09, 15.33, 15.57]) if (t < time) knock(t, 900, 0.3, 9); const w = S.walk; for (let t = w[0][0], i = 0; t < time - 0.4; t += 0.075, i++) if (t < w[1][0] || t > w[2][0]) knock(t, 1900 + 300 * (i % 3), 0.12 * (1 - 0.6 * (t - w[0][0]) / (time - w[0][0])), 1 + i % 4);
    return out.filter((e) => e.at < time - 0.2);
}
export const also = (act, kit) => [...(kit.score ? waded(kit.score, kit.time, kit, kit.pan) : []), ...(kit.kept ? shell(kit.kept, kit, kit.pan) : [])];
