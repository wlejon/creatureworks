// Two birds and one thing they both want: each goes by its own timeline (perch.js), and what they fight over is in whichever bill has it.
//   duo(body, spec) -> { time, thing(t) -> { at, yaw, tip }, birds: [{ at(t), fluff(t), shut(t), middle(t), bill(t), pose(t) }...] }
// The first faces +z, the second -z; each is put so that the thing, lying at [0, 0], is where its bill comes down.
import { perch } from "./perch.js";
import { keyed } from "./course.js";
const mix = (a, b, t) => a + (b - a) * t, ease = (a, b, t) => { const u = Math.max(0, Math.min(1, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
const G = 9.81 * 4.2, PECK = 0.84;
const BASE = { gravity: G, air: 0.16, breath: 1.1, peck: PECK, tailHz: 4, tailGive: 0.5, neck: 0.78, still: 0.8, swing: 0.22, lift: 0.1, throwAt: 0.02, throwLong: 0.13, even: 0.18, rolls: 0.022, bobs: 0.01, tips: 0.035 };
/** Beats of its wings: what opens them and what they do. [[from, until, how far open, up, down (degrees), beats a second]...] */
function beats(list) { const fold = [], flap = []; for (const [from, to, open, up, down, rate] of list) { fold.push([from - 0.06, -open, 0.1], [to, 0, 0.16]); const half = 0.5 / rate; let t = from, high = true; while (t < to - half * 0.5) { flap.push([t - half * 0.5, high ? up : down, half * 0.95]); t += half; high = !high; } flap.push([t - half * 0.5, 0, 0.12]); } return { fold, flap }; }

export const DUO = {
    // Two pigeons and a crust. One is at it; the other walks up and takes the far end; they tug; it tears loose, and the first beats the other off with its wing.
    pigeons() {
        const T = 11, GRAB = 2.55, TORN = 5.0, DROP = 7.25, HALF = 0.1;
        // The tug: to and fro along the way between them, and up off the ground.
        const to = keyed([[2.55, 0], [2.8, 0.07], [3.1, -0.05], [3.4, 0.09], [3.75, -0.09], [4.1, 0.05], [4.45, -0.06], [4.75, 0.08], [TORN, 0.0]]), up = keyed([[2.6, 0.03], [2.95, 0.14], [3.3, 0.1], [3.7, 0.2], [4.2, 0.15], [4.7, 0.24], [TORN, 0.26]]), slew = keyed([[2.6, 0], [3.0, 0.12], [3.5, -0.14], [4.0, 0.12], [4.5, -0.1], [TORN, 0]]);
        const A = beats([[3.5, 3.95, 0.55, 45, -5, 6], [5.5, 6.25, 0.95, 62, -18, 7]]), B = beats([[3.0, 3.5, 0.6, 45, -5, 6], [4.4, 4.9, 0.6, 48, -5, 6], [5.66, 6.65, 0.95, 60, -15, 7]]);
        const a = {
            ...BASE, time: T, hops: [[5.42, 0.34], [7.75, -0.34]],
            moves: {
                yaw: [[1.35, 26, 0.1], [1.75, 0, 0.1], [3.0, 9, 0.12], [3.45, -10, 0.12], [3.95, 9, 0.12], [4.45, 0, 0.12], [5.1, -18, 0.12], [5.26, 16, 0.12], [5.42, 0, 0.1], [6.5, 20, 0.11], [6.85, -8, 0.1], [7.2, 0, 0.1], [9.9, 30, 0.11], [10.5, 0, 0.1]],
                pitch: [[0.45, 58, 0.13], [0.8, 44, 0.09], [0.94, 60, 0.08], [1.1, 0, 0.16], [1.75, 12, 0.1], [2.3, 56, 0.16], [2.85, 34, 0.2], [TORN, 12, 0.12], [5.45, 24, 0.1], [6.4, 0, 0.12], [7.0, 50, 0.16], [7.36, 4, 0.16], [8.5, 58, 0.14], [8.9, 44, 0.09], [9.04, 60, 0.08], [9.22, 46, 0.09], [9.36, 60, 0.08], [9.55, 0, 0.16]],
                roll: [[3.0, 12, 0.12], [3.5, -12, 0.12], [4.0, 10, 0.12], [4.5, 0, 0.12], [6.5, 8, 0.1], [6.9, 0, 0.1]],
                lean: [[0.38, 35, 0.24], [1.1, -2, 0.26], [2.2, 35, 0.26], [2.75, 12, 0.25], [3.35, 20, 0.2], [3.7, 4, 0.22], [4.1, 16, 0.2], [4.45, 2, 0.2], [TORN, -12, 0.16], [5.3, 4, 0.12], [5.5, -20, 0.14], [6.3, 0, 0.25], [6.95, 34, 0.25], [7.36, 0, 0.26], [8.42, 35, 0.26], [9.55, 0, 0.28]],
                crouch: [[0.38, 0.05, 0.24], [1.1, 0, 0.26], [2.2, 0.05, 0.26], [2.75, 0.09, 0.2], [3.35, 0.04, 0.2], [3.7, 0.1, 0.2], [4.1, 0.05, 0.2], [4.45, 0.11, 0.2], [TORN, 0.02, 0.16], [6.95, 0.05, 0.25], [7.36, 0, 0.26], [8.42, 0.05, 0.26], [9.55, 0, 0.28]],
                reach: [[0.45, 1, 0.16], [0.8, 0.75, 0.09], [0.94, 1, 0.07], [1.1, 0, 0.18], [2.3, 1, 0.17], [2.62, 0, 0.1], [8.48, 1, 0.16], [8.9, 0.75, 0.09], [9.04, 1, 0.07], [9.22, 0.75, 0.09], [9.36, 1, 0.07], [9.55, 0, 0.18]],
                open: [[0.5, 8, 0.05], [0.62, 0, 0.04], [2.38, 10, 0.06], [2.56, 4, 0.04], [DROP, 10, 0.05], [7.45, 0, 0.06], [8.55, 8, 0.05], [8.65, 0, 0.04]],
                stretch: [[1.2, 0.04, 0.16], [2.1, 0, 0.15], [6.35, 0.05, 0.16], [6.9, 0, 0.15], [9.7, 0.04, 0.16], [10.5, 0, 0.16]], side: [[3.0, 0.02, 0.2], [3.5, -0.02, 0.2], [4.1, 0.02, 0.2], [4.6, 0, 0.2]],
                fluff: [[2.7, 0.25, 0.3], [7.6, 0.12, 0.5], [9.6, 0, 0.6]], fan: [[3.4, 4, 0.2], [4.1, 0, 0.2], [5.4, 7, 0.1], [6.35, 0, 0.3]], ...A,
            },
            flicks: [[1.36, 'blink', 1, 0.16], [2.32, 'blink', 1, 0.2], [5.5, 'blink', 1, 0.18], [6.52, 'blink', 1, 0.16], [8.5, 'blink', 1, 0.2], [10.0, 'blink', 1, 0.16], [6.45, 'cock', 10, 0.3]],
            shakes: [[7.85, 8.25, 4, 13]],
        };
        const b = {
            ...BASE, time: T, air: 0.17, steps: [[0.5, 1, 0.3], [0.8, -1, 0.6], [1.1, 1, 0.6], [1.4, -1, 0.6], [1.7, 1, 0.3]], hops: [[5.62, -0.42], [6.08, -0.45], [6.52, -0.33]],
            moves: {
                yaw: [[0.15, 0, 0.1], [2.95, -9, 0.12], [3.45, 10, 0.12], [3.95, -9, 0.12], [4.45, 0, 0.12], [7.1, 42, 0.11], [7.7, 12, 0.1], [8.1, 0, 0.1], [9.3, -46, 0.12], [9.9, -10, 0.1], [10.5, 0, 0.1]],
                pitch: [[2.0, 24, 0.12], [2.35, 56, 0.15], [2.85, 34, 0.2], [TORN, -6, 0.1], [5.5, 2, 0.1], [7.1, -4, 0.12], [8.35, 58, 0.15], [8.85, -4, 0.17], [10.5, 0, 0.1]],
                roll: [[3.0, -12, 0.12], [3.5, 12, 0.12], [4.0, -10, 0.12], [4.5, 0, 0.12], [7.35, 12, 0.1], [7.7, 0, 0.1]],
                lean: [[2.25, 35, 0.25], [2.75, 18, 0.22], [3.0, 4, 0.2], [3.4, 18, 0.2], [3.7, 10, 0.2], [4.05, 2, 0.2], [4.4, 10, 0.2], [4.75, 0, 0.2], [TORN, -20, 0.12], [5.4, 0, 0.15], [5.65, -14, 0.12], [6.75, -2, 0.25], [8.28, 35, 0.25], [8.85, 0, 0.27]],
                crouch: [[2.25, 0.05, 0.25], [2.8, 0.1, 0.2], [3.4, 0.05, 0.2], [3.8, 0.1, 0.2], [4.4, 0.06, 0.2], [4.7, 0.11, 0.2], [TORN, 0, 0.14], [8.28, 0.05, 0.25], [8.85, 0, 0.27]],
                reach: [[2.36, 1, 0.16], [2.62, 0, 0.1], [8.34, 1, 0.16], [8.85, 0, 0.18]], open: [[2.4, 10, 0.06], [2.56, 4, 0.04], [TORN, 9, 0.05], [5.4, 0, 0.1], [8.45, 8, 0.05], [8.6, 0, 0.05]],
                stretch: [[2.05, 0.02, 0.1], [2.3, 0, 0.1], [6.95, 0.06, 0.16], [8.1, 0, 0.16], [9.2, 0.04, 0.16], [10.3, 0, 0.16]], side: [[3.0, -0.02, 0.2], [3.5, 0.02, 0.2], [4.1, -0.02, 0.2], [4.6, 0, 0.2], [7.2, 0.02, 0.2], [8.1, 0, 0.2]],
                fluff: [[2.7, 0.35, 0.3], [5.6, 0, 0.2], [9.35, 0.5, 0.35], [10.1, 0, 0.4]], fan: [[4.4, 4, 0.2], [TORN, 0, 0.2], [5.6, 8, 0.1], [6.7, 0, 0.3]], ...B,
            },
            flicks: [[0.3, 'blink', 1, 0.16], [2.36, 'blink', 1, 0.2], [5.55, 'blink', 1, 0.2], [7.12, 'blink', 1, 0.16], [8.36, 'blink', 1, 0.2], [9.32, 'blink', 1, 0.16], [7.0, 'cock', 10, 0.3]],
            shakes: [[9.4, 9.8, 4, 13]],
        };
        return {
            time: T, half: HALF, kind: 'crust', a, b, birds: 'pigeon', after: 1.2,
            /** Where the crust is as both have it. */
            tug: (t) => ({ at: [0.03 * Math.sin(5 * t) * ease(GRAB, 3, t), 0.026 + up(t) * ease(GRAB, GRAB + 0.4, t), to(t) * ease(GRAB, GRAB + 0.3, t)], yaw: slew(t), tip: 0 }), grab: GRAB, torn: TORN, drop: DROP, rests: [0, 0.026, 0],
        };
    },
};

export function duo(body, spec) {
    const { time: T, half, tug, grab, torn, drop, rests } = spec, lap = (t) => ((t % T) + T) % T, start = [-PECK - half, PECK + half + spec.after], turned = [1, -1];
    // (What both have: each has its own end, so each bill is put there.)
    const end = (w, k) => { const s = k ? half : -half, c = Math.cos(w.yaw), q = Math.sin(w.yaw); return [w.at[0] + q * s, w.at[1], w.at[2] + c * s]; };
    const own = (k, p) => [p[0] * turned[k], p[1], (p[2] - start[k]) * turned[k]], share = (k, t) => { t = lap(t); const until = k ? torn : torn + 0.02; return ease(grab - 0.14, grab, t) * (1 - ease(until, until + (k ? 0.1 : 0.26), t)); };
    const birds = [spec.a, spec.b].map((s, k) => {
        const holds = (t) => { const u = share(k, t); return u > 0 ? { at: own(k, end(tug(lap(t)), k)), share: u } : null; }, F = { ...perch(body, { ...s, holds }), holds }, head = F.index.head, trunk = F.index.body;
        const world = (p) => [p[0] * turned[k], p[1], p[2] * turned[k] + start[k]];
        return {
            ...F,
            at(t) { const a = F.at(t), z = F.gone(t) ; for (let o = 0; o < a.length; o += 16) { a[o + 14] += z; if (k) for (const e of [0, 2, 4, 6, 8, 10, 12, 14]) a[o + e] = -a[o + e]; a[o + 14] += start[k]; } return a; },
            middle: (t) => world([0, body.look.y, F.gone(t)]),
            /** Its bill's tip, its head's turns, its body and its neck, in the world. */
            bill(t) { const p = F.pose(t), M = p.M[head], g = F.gone(t), b = body.rig.bill, put = (v) => world([v[0], v[1], v[2] + g]), dir = (v) => [v[0] * turned[k], v[1], v[2] * turned[k]]; return { tip: put([0, 1, 2].map((r) => p.at[head][r] + M[3 * r] * b[0] + M[3 * r + 1] * b[1] + M[3 * r + 2] * b[2])), head: put(p.at[head]), body: put(p.at[trunk]), way: dir([M[2], M[5], M[8]]) }; },
        };
    });
    /** The thing: lying, between them, in the first's bill, or falling from it. */
    const carried = (t) => { const u = ease(torn, torn + 0.2, t), { tip, way } = birds[0].bill(t), yaw = mix(tug(torn).yaw, Math.atan2(way[0], way[2]), u), l = mix(1, 0.6, u) * half; return { at: [tip[0] + l * Math.sin(yaw), tip[1] - 0.01 * u, tip[2] + l * Math.cos(yaw)], yaw, tip: 0.3 * u }; };
    const thing = (t) => {
        t = lap(t); const lies = { at: rests, yaw: 0, tip: 0 }; if (t < grab) return lies; if (t < torn) return tug(t);
        const blend = (p, q, u) => ({ at: p.at.map((v, i) => mix(v, q.at[i], u)), yaw: mix(p.yaw, q.yaw, u), tip: mix(p.tip, q.tip, u) });
        if (t < drop) return carried(t);
        const from = carried(drop), fall = Math.min(1, (t - drop) / Math.max(0.02, Math.sqrt(2 * Math.max(0, from.at[1] - rests[1]) / G))), last = { at: [from.at[0], rests[1], from.at[2]], yaw: from.yaw, tip: 0 }, down = { ...blend(from, last, fall), at: [from.at[0], mix(from.at[1], rests[1], fall * fall), from.at[2]] };
        return t < 8.6 ? down : blend(last, lies, ease(8.62, 9.4, t));       // (Pecked back to where it lay.)
    };
    return { time: T, birds, thing };
}
/** What is wrong with the two of them together. */
export function judgeDuo(body, spec, say) {
    const D = duo(body, spec), fails = [], fail = (s) => { fails.push(s); say(`FAIL ${s}`); }, far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); let off = [[0, 0], [0, 0]], near = [9, 0], quick = [0, 0], low = [9, 0], was = D.thing(0);
    for (let t = 0; t < D.time; t += 1 / 120) {
        const w = D.thing(t), [a, b] = D.birds.map((q) => q.bill(t)), c = [Math.sin(w.yaw) * spec.half, 0, Math.cos(w.yaw) * spec.half];
        if (t > spec.grab && t < spec.torn) [a, b].forEach((q, k) => { const d = far(q.tip, w.at.map((v, i) => v + (k ? 1 : -1) * c[i])); if (d > off[k][0]) off[k] = [d, t]; });
        const d = Math.min(far(a.body, b.body) - 0.62, far(a.head, b.head) - 0.2, far(a.head, b.body) - 0.4, far(b.head, a.body) - 0.4); if (d < near[0]) near = [d, t];
        const v = far(w.at, was.at) * 120; if (v > quick[0]) quick = [v, t]; if (w.at[1] < low[0]) low = [w.at[1], t]; was = w;
    }
    say(`their bills are ${off.map(([d, t]) => `${(100 * d).toFixed(1)} cm (${t.toFixed(2)})`).join(' and ')} off what they hold at most; they come to ${(100 * near[0]).toFixed(0)} cm of each other at ${near[1].toFixed(2)}; it is moved at up to ${quick[0].toFixed(1)} m/s at ${quick[1].toFixed(2)}, and lies at ${(100 * low[0]).toFixed(1)} cm`);
    if (off.some(([d]) => d > 0.02)) fail('it is not in their bills'); if (near[0] < 0) fail('one is in the other'); if (quick[0] > 9) fail('it jumps');
    return fails;
}
