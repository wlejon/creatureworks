// A great bird sits a snowfall out (trip.js, with nowhere to go): what it does, how much snow lies on it, and one flake.
//   sitting(body, name) -> { time, score, F (trip.js's), at(t), fluff(t), shut(t), snow(t) -> [back, head], flakes(t) -> [{ at, way (9), r }], view(t), thrown: [{ t, at, v, r }] }
import { app, mul, rx, ry, rz } from "./gait.js"; import { trip } from "./trip.js"; import { moved } from "./act.js";
const add = (a, b, k = 1) => a.map((v, i) => v + k * b[i]), mix = (a, b, t) => a + (b - a) * t, clamp = (v) => Math.max(0, Math.min(1, v)), ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, TAU = 2 * Math.PI, seeded = (s) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
const HOLD = { cruise: 7.5, rate: [2.7, 3.5], amp: [40, 56], mid: [10, 14], fold: [0.42, 0.5], wrist: [24, 32], pitch: [9, -7], bend: 24, down: 0.54, hold: { flap: 16, fore: 1, hand: 5, bend: 8 }, soft: 0.34, tuck: 0.55 };
/** The top of the rock it sits on (m). */
export const ROCK = 1.25;
// Where a flake comes to lie: on the ridge of its bill (from its head's own place, as made).
const BILL = [0, 0.0235, 0.12];
export const SITS = {
    // It is an eagle; it is snowing; these two things have nothing to do with each other. It looks over what is its own. It looks at us. The snow comes up over its shoulders and stands
    // on its head, and it does not move. Its eyes shut. One flake, a large one, takes its time coming down, and comes to rest on the end of its bill.
    // It looks at it with one eye. It looks at it with the other. With both. It sneezes. (Did anybody see?) You saw nothing.
    // Then it has had enough: it stands out every feather it has and shakes itself, and all of it goes, and there is an eagle. And here comes another flake. It shuts its eyes.
    eagle_snowed: {
        time: 66, view: [[0, 1.1, 0.0, 0.0], [6.0, 0.8, 0.0, 0.16, 6], [22.5, 0.5, 0.0, 0.39, 4.5], [35.9, 0.62, 0.0, 0.36, 1.2], [42.2, 1.1, 0, 0.1, 1.4], [47.5, 0.85, 0, 0.18, 2.5], [54.5, 0.5, 0.0, 0.39, 4]],
        clear: [[0, 0.1, 0.1], [4, 0, 8], [46.2, 1, 5], [55, 0.75, 8]],
        // [the moment it starts down, when it comes to rest on its bill, when it is thrown off]
        flakes: [[23.5, 29.2, 36.22], [53.5, 59.4, 99]], sneeze: 36.2, shake: [44.4, 46.4],
        back: [[-1, 0.3, 0.1], [0.5, 0.85, 34], [44.5, 0, 1.4], [47, 0.2, 19]], head: [[-1, 0.3, 0.1], [0.5, 0.82, 30], [36.2, 0.42, 0.12], [38, 0.55, 5], [44.4, 0, 0.8], [47, 0.28, 19]],
        falls: [[-1, 0.55, 0.1], [6, 1, 10], [38, 0.7, 4], [47, 0.45, 5]],
        spec: {
            gravity: 9.81, breath: 0.4, heave: 1.5, tailHz: 2.6, tailGive: 0.4, fans: 5, perches: [{ at: [ROCK, 0], lean: -52 }], flights: [], fly: HOLD,
            moves: {
                yaw: [[2.6, -44, 0.2], [6.2, 8, 0.18], [8.6, 34, 0.16], [13.0, -6, 0.2], [16.5, 4, 0.5], [30.6, 24, 0.14], [32.2, -20, 0.2], [33.6, 4, 0.16], [34.2, 12, 0.07], [34.3, -10, 0.08], [34.42, 10, 0.08], [34.55, 4, 0.1], [37.3, -52, 0.12], [38.2, 48, 0.17], [39.2, 33, 0.14], [42.6, 0, 0.3], [49.5, -30, 0.2], [51.2, 33, 0.18], [54.5, 6, 0.2]],
                pitch: [[2.6, -4, 0.2], [6.2, 4, 0.18], [8.6, 7, 0.16], [13, 6, 0.2], [17.0, 12, 2.5], [29.35, 4, 0.14], [30.6, 14, 0.14], [33.6, 20, 0.2], [34.55, 12, 0.14], [35.2, -4, 0.25], [35.6, -13, 0.22], [35.9, -22, 0.2], [36.2, 40, 0.08], [36.5, 8, 0.25], [39.2, 8, 0.14], [42.6, 14, 0.4], [46.6, -6, 0.3], [49.5, 2, 0.2], [51.2, 7, 0.18], [54.5, 5, 0.2], [61.4, 15, 2.2]],
                roll: [[30.6, 20, 0.14], [32.2, -22, 0.2], [33.6, 0, 0.16], [39.2, 4, 0.14], [41.8, 0, 0.3]],
                stretch: [[9, 0.015, 0.3], [14, -0.028, 4], [29.35, -0.005, 0.2], [35.2, 0.012, 0.3], [36.2, -0.02, 0.08], [36.6, 0.03, 0.2], [42, -0.01, 0.6], [46.5, 0.04, 0.35], [56, -0.015, 4]], poke: [[33.6, -0.012, 0.2], [34.6, 0, 0.2], [35.2, -0.015, 0.6], [36.2, 0.045, 0.08], [36.5, 0, 0.3]],
                lean: [[35.1, -3, 0.8], [36.2, 9, 0.12], [36.7, 0, 0.6], [43, 14, 0.8], [46.3, -5, 0.6], [56, 0, 3]], crouch: [[12, 0.012, 5], [36.2, 0.02, 0.1], [36.7, 0, 0.4], [43, 0.022, 0.8], [46.3, -0.004, 0.5], [57, 0.01, 4]],
                fluff: [[0, 0.35, 0.1], [12, 1.0, 6], [35.2, 1.4, 0.8], [36.2, 0.7, 0.1], [37, 0.2, 0.4], [42.4, 1.9, 1.5], [46.2, 0, 0.5], [56, 0.8, 5]],
                fold: [[42.8, -0.1, 0.8], [44.2, -0.48, 0.6], [45.9, 0, 0.7]], fan: [[43.4, 4, 0.7], [46.4, 0, 0.5]], cock: [[43.4, 8, 0.7], [46.4, 0, 0.5]],
                open: [[35.2, 9, 0.2], [35.6, 15, 0.2], [35.9, 22, 0.2], [36.2, 28, 0.05], [36.36, 0, 0.12], [36.9, 5, 0.1], [37.2, 0, 0.1]],
                blink: [[15.5, 0.35, 3], [20, 1, 2.2], [29.3, 0, 0.12], [35.75, 1, 0.14], [36.75, 0, 0.1], [44.4, 1, 0.1], [46.2, 0, 0.1], [59.9, 0.5, 0.5], [61.6, 1, 1.6]],
            },
            flicks: [[0.9, 'blink', 1, 0.16], [2.62, 'blink', 1, 0.17], [6.22, 'blink', 1, 0.17], [8.62, 'blink', 1, 0.17], [12.1, 'blink', 1, 0.5], [30.62, 'blink', 1, 0.16], [32.22, 'blink', 1, 0.17], [33.1, 'blink', 1, 0.14], [37.32, 'blink', 1, 0.14], [38.22, 'blink', 1, 0.15], [41.0, 'blink', 1, 0.6], [49.52, 'blink', 1, 0.17], [51.22, 'blink', 1, 0.17], [54.5, 'blink', 1, 0.17], [36.2, 'cock', -9, 0.5], [36.22, 'fold', -0.16, 0.5], [47.6, 'fold', -0.1, 0.4], [47.6, 'cock', 8, 0.6]],
            shakes: [[44.4, 46.4, 13, 7.5], [46.75, 47.15, 4, 11]],
        },
    },
};
export function sitting(body, name) {
    const score = SITS[name], T = score.time, spec = { ...score.spec, time: T }, F = trip(body, spec), { index: B } = F, R = (n) => body.bones[B[n]].at, random = seeded(17), keyed = (K) => moved(K, { from: 0, to: T, loose: 1 }), back = keyed(score.back), head = keyed(score.head), keyedClear = keyed(score.clear);
    const on = (p, n, at) => add(p.at[B[n]], app(p.M[B[n]], at.map((v, e) => v - R(n)[e])));
    const perch = (t) => { const p = F.pose(t); return { at: add(p.at[B.head], app(p.M[B.head], BILL)), M: p.M[B.head] }; };
    /** A flake: down as a leaf comes, slower and slower, to its bill; on it, wherever that goes; off it. */
    const flakes = (t) => score.flakes.map(([from, lands, off]) => {
        if (t < from || t > off + 1.2) return null; const flat = mul(ry(0.4), rx(0));
        if (t < lands) { const u = (t - from) / (lands - from), q = 1 - u, b = perch(lands).at, a = 2.2 * t, w = Math.min(1, 3.2 * q) * (1 - 0.0 * u); return { at: [b[0] + 0.075 * w * Math.sin(a) + 0.16 * q, b[1] + 0.62 * q ** 1.15 + 0.012 * w * Math.cos(2 * a), b[2] + 0.06 * w * Math.cos(0.8 * a) + 0.1 * q], M: mul(rz(-0.55 * w * Math.cos(a)), mul(rx(0.4 * w * Math.sin(0.8 * a) + 0.15), ry(0.5 * t * q))), r: 0.021 }; }
        if (t < off) { const b = perch(t); return { at: b.at, M: mul(b.M, mul(rx(0.2), flat)), r: 0.021 }; }
        const b = perch(off), u = t - off, far = (1 - Math.exp(-3 * u)) / 3; return { at: add(b.at, [0.5 * far, 1.5 * far - 0.35 * u * u, 4.6 * far]), M: mul(b.M, mul(rx(9 * u), rz(7 * u))), r: 0.021 * (1 - ease((u - 0.8) / 0.4)) };
    }).filter(Boolean);
    // --- what is thrown off it: off its head as it sneezes, off all of it as it shakes itself ---
    const thrown = []; for (let i = 0; i < 260; i++) { const t = score.sneeze + 0.02 + 0.1 * random(), p = F.pose(t), a = TAU * random(), q = on(p, 'head', [0.05 * Math.cos(a) * random(), R('head')[1] + 0.05 + 0.02 * random(), R('head')[2] + 0.06 * (random() - 0.3)]); thrown.push({ t, at: q, v: [0.9 * (random() - 0.5), 0.5 + 1.2 * random(), 1.4 + 1.8 * random()], r: 0.0012 + 0.0036 * random() ** 3 }); }
    for (let i = 0; i < 1500; i++) {
        const t = score.shake[0] + 0.1 + 1.3 * random() ** 1.5, p = F.pose(t), s = random() < 0.5 ? -1 : 1, top = random() < 0.22, z = top ? R('head')[2] + 0.07 * (random() - 0.5) : mix(-0.3, 0.2, random()), Y = R('body')[1], q = top ? on(p, 'head', [0.04 * s, Y + 0.075, z]) : on(p, 'body', [0.1 * s * random(), Y + 0.12, z]), v = 0.7 + 2.3 * random(), a = TAU * random();
        thrown.push({ t, at: q, v: [s * v * (0.6 + 0.4 * Math.cos(a)), 0.4 + 1.9 * random(), 0.9 * Math.sin(a) * v], r: 0.0014 + 0.0062 * random() ** 4 });
    }
    const puffs = [[score.sneeze + 0.05, 'head', [0, 0.02, 0.1], [0, 0.25, 1.5], 0.16, 0.9], ...Array.from({ length: 14 }, (_, i) => [score.shake[0] + 0.25 + 0.11 * i, 'body', [0.1 * (i % 2 ? 1 : -1), 0.1, 0.12 - 0.04 * i], [(i % 2 ? 1 : -1) * (0.5 + 0.06 * i), 0.35, 0.15], 0.26, 1.2])].map(([t, n, off, go, size, lasts]) => ({ t, at: on(F.pose(t), n, add(R(n), off)), go, size, lasts }));
    const view = (t) => { let v = score.view[0].slice(1, 4); for (const [a, near, x, h, over] of score.view.slice(1)) { if (t <= a) break; const w = ease((t - a) / over), k = [near, x, h]; v = v.map((q, i) => q + (k[i] - q) * w); } return v; };
    return { time: T, score, F, spec, at: F.at, fluff: F.fluff, shut: F.shut, snow: (t) => [Math.max(0, back(t)), Math.max(0, head(t)), R('lid+')[1], R('lid+')[2]], flakes, thrown, puffs, falls: keyed(score.falls), clear: (t) => clamp(keyedClear(t)), view, perch };
}
