// A robin and a worm: what the bird does (perch.js's timeline), and where the worm is because of it.
//   foraging(body) -> { time, bird (perch.js), spec, worm(t, out Float32Array 4 (N + 1)): each place along it, and how thick, hole, middle(t) }
import { perch } from "./perch.js";
import { app } from "./gait.js";
import { solid } from "./against.js";
import { robin } from "../sound/songs.js"; const fs = require('fs');
const mix = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = (a, b, t) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); }, TAU = 2 * Math.PI;
const keyed = (K) => (t) => { let v = K[0].slice(1, -1); for (const k of K.slice(1)) { if (t <= k[0]) break; const u = ease(k[0], k[0] + k.at(-1), t); v = v.map((a, i) => mix(a, k[i + 1], u)); } return v; };
const STAND = 1.48, HOLE = [0, 0, STAND + 0.66], LONG = 0.66;
export const N = 30;
/** Where its bill is, up and ahead, while it has hold of the worm and the ground has hold of it too: heaves, each giving some of it back. */
export const TUGS = [[0, 0.02, HOLE[2], 0], [10.25, 0.13, HOLE[2], 0.22], [10.7, 0.1, HOLE[2], 0.25], [11.1, 0.21, HOLE[2] - 0.01, 0.25], [11.6, 0.17, HOLE[2], 0.25], [12.1, 0.36, HOLE[2] + 0.0, 0.6],
    [15, 0.02, HOLE[2], 0.5], [19.35, 0.15, HOLE[2], 0.25], [19.9, 0.12, HOLE[2], 0.3], [20.4, 0.25, HOLE[2] - 0.01, 0.3], [21.0, 0.21, HOLE[2], 0.3], [21.6, 0.36, HOLE[2] - 0.01, 0.35], [22.3, 0.32, HOLE[2], 0.3], [22.9, 0.56, HOLE[2] - 0.01, 1.9]];
export const HELD = [[10.12, 13.0], [19.22, 24.9]], SNEEZE = 34.32;
const TUG = keyed(TUGS);
/** What it says, and when: [s, what (songs.js), which, how many syllables]. Its bill opens on each note of it. */
export const SAID = [[13.04, 'peek', 1], [13.21, 'peek', 2], [13.39, 'peek', 3], [14.45, 'tut', 1], [14.66, 'tut', 2], [25.42, 'tut', 3], [25.6, 'tut', 4], [25.76, 'tut', 5], [26.5, 'tut', 6], [40.28, 'song', 11, 3], [46.13, 'song', 4, 3]];
const opened = SAID.flatMap(([t, says, of, count]) => robin[says](of, count).said.flatMap(([a, b]) => [[t + a - 0.02, { song: 13, peek: 15, tut: 5 }[says], 0.035], [t + b - 0.03, says === 'song' ? 3 : 0, 0.05]]).concat(says === 'song' ? [[t + robin.song(of, count).said.at(-1)[1] + 0.03, 0, 0.08]] : []));
const has = (t) => HELD.reduce((v, [a, b]) => Math.max(v, ease(a, a + 0.07, t) * (1 - ease(b, b + 0.26, t))), 0);
export const SPEC = {
    // It comes along, stands tall, puts an eye to the ground. It looks away; and then it is there; and then it is not. One eye, the other eye. It strikes, and pulls, and it slips: it sits back, looks whether anybody saw.
    // It strikes again and heaves, and it comes, all at once. It stands there with it, very fine. And the worm gets about its bill, and up its nose. It sneezes. One eye to the hole, for a long time. Then it was never after a worm at all.
    time: 48, once: true, gravity: 9.81 * 5.6, air: 0.13, breath: 1.5, peck: 0.66, tailHz: 5.5, tailGive: 0.9, neck: 0.66, still: 0.72,
    holds: (t) => ({ at: [0, ...TUG(t)], share: has(t) }),
    hops: [[0.6, 0.5], [1.0, 0.56], [1.4, 0.42], [13.36, -0.22], [17.1, 0.22], [25.12, -0.32], [25.5, -0.12], [36.3, 0.44], [43.0, 0.5, 5], [43.4, 0.58, 4], [43.8, 0.55, -5], [44.9, 0.5, -6], [45.3, 0.56, 4], [45.7, 0.5, 0]],
    moves: {
        yaw: [[2.1, 40, 0.11], [2.6, -38, 0.13], [3.3, 34, 0.12], [5.4, -58, 0.13], [7.15, 0, 0.1], [7.7, 36, 0.11], [8.4, -36, 0.13], [9.2, 0, 0.12], [13.75, 14, 0.1], [14.7, 0, 0.1], [15.4, 62, 0.13], [16.0, -58, 0.15], [16.6, 0, 0.11], [17.6, 32, 0.12], [18.75, 0, 0.1], [26.0, -44, 0.13], [26.9, 46, 0.14], [27.9, 12, 0.1], [29.0, 0, 0.1], [30.5, 9, 0.1], [31.2, -7, 0.1], [35.6, 10, 0.1], [36.15, 0, 0.08], [37.95, 36, 0.12], [39.0, -36, 0.14], [40.3, 0, 0.12], [41.0, 64, 0.13], [41.7, -24, 0.13], [42.7, 0, 0.1], [44.2, -30, 0.1], [44.75, 0, 0.09], [46.1, 40, 0.11], [46.9, 0, 0.1]],
        pitch: [[2.1, -8, 0.11], [2.6, -4, 0.12], [3.3, 16, 0.12], [5.4, -4, 0.12], [7.15, 22, 0.1], [7.7, 20, 0.1], [9.2, 34, 0.12], [9.98, 78, 0.13], [10.3, 60, 0.2], [11.1, 40, 0.25], [12.1, 20, 0.6], [13.02, -4, 0.25], [13.6, 4, 0.12], [14.7, 24, 0.1], [15.4, -4, 0.12], [16.6, 10, 0.1], [17.6, 24, 0.12], [18.75, 36, 0.12], [19.06, 78, 0.13], [19.4, 50, 0.2], [20.4, 36, 0.25], [21.6, 26, 0.3], [22.9, 14, 1.2], [24.93, -22, 0.09], [25.5, -4, 0.12], [26.9, -10, 0.12], [29.0, 4, 0.1], [30.5, 12, 0.1], [31.2, 4, 0.1], [33.2, -8, 0.14], [33.6, -18, 0.14], [34.0, -30, 0.16], [34.27, 44, 0.09], [34.6, 6, 0.15], [35.6, 26, 0.12], [36.62, 78, 0.12], [37.0, 72, 0.12], [37.14, 78, 0.12], [37.35, 24, 0.16], [40.3, -4, 0.13], [41.0, 4, 0.12], [42.7, 0, 0.1]],
        roll: [[2.6, 8, 0.11], [3.3, 34, 0.12], [4.2, 40, 0.08], [5.4, 0, 0.11], [7.7, 34, 0.11], [8.4, -34, 0.14], [9.2, 0, 0.12], [13.75, 18, 0.1], [14.7, 0, 0.1], [16.0, -8, 0.12], [16.6, 0, 0.1], [17.6, 34, 0.12], [18.75, 0, 0.1], [26.9, 10, 0.12], [27.9, 0, 0.1], [30.5, 14, 0.1], [31.2, -12, 0.12], [31.7, 0, 0.1], [35.0, 16, 0.12], [35.6, 0, 0.1], [37.95, 40, 0.12], [39.0, -40, 0.15], [40.3, 0, 0.12], [41.7, 9, 0.1], [42.7, 0, 0.1]],
        lean: [[0.02, 6, 0.2], [1.8, -10, 0.16], [3.3, 8, 0.2], [5.4, -4, 0.2], [7.15, 10, 0.14], [9.2, 24, 0.3], [9.92, 60, 0.17], [10.3, 42, 0.25], [11.1, 22, 0.3], [12.1, 16, 0.6], [13.06, 3, 0.35], [13.8, -4, 0.2], [14.7, 8, 0.16], [15.4, -6, 0.16], [17.0, 4, 0.1], [17.5, 22, 0.2], [18.75, 28, 0.16], [19.0, 60, 0.17], [19.4, 38, 0.25], [20.4, 18, 0.3], [21.6, 12, 0.4], [22.9, 12, 1], [24.96, -10, 0.22], [25.7, -6, 0.2], [26.0, -12, 0.2], [29.0, -2, 0.2], [33.2, -8, 0.2], [33.9, -16, 0.2], [34.26, 24, 0.1], [34.65, 0, 0.2], [35.6, 8, 0.14], [36.56, 60, 0.17], [37.35, 30, 0.2], [40.3, -8, 0.2], [42.6, 4, 0.2], [44.2, -6, 0.15], [44.8, 5, 0.1], [46.1, -8, 0.16]],
        crouch: [[1.82, -0.03, 0.15], [3.3, 0.02, 0.18], [7.15, 0.03, 0.12], [9.2, 0.06, 0.3], [9.92, 0.1, 0.17], [10.3, 0.07, 0.25], [11.1, 0.1, 0.3], [12.1, 0.1, 0.4], [13.04, 0.02, 0.25], [13.6, 0.05, 0.2], [14.7, 0, 0.16], [17.5, 0.05, 0.2], [19.0, 0.1, 0.17], [19.4, 0.07, 0.25], [20.4, 0.1, 0.3], [21.6, 0.06, 0.3], [22.9, 0.05, 1], [24.9, 0, 0.1], [26.0, -0.03, 0.2], [29.0, 0, 0.2], [33.2, 0.02, 0.3], [34.26, 0.06, 0.09], [34.7, 0.02, 0.2], [36.56, 0.1, 0.17], [37.35, 0.06, 0.2], [40.3, -0.02, 0.2], [42.6, 0, 0.15]],
        side: [[3.4, 0.03, 0.2], [5.4, 0, 0.15], [8.4, -0.02, 0.2], [9.2, 0, 0.15], [20.4, 0.02, 0.25], [21.0, -0.02, 0.3], [21.6, 0.022, 0.3], [22.3, -0.02, 0.3], [22.9, 0, 0.3], [38.0, 0.025, 0.2], [39.0, -0.025, 0.2], [40.3, 0, 0.15]],
        reach: [[10.0, 1, 0.12], [10.22, 0, 0.14], [19.08, 1, 0.12], [19.32, 0, 0.14], [36.65, 1, 0.12],  [37.35, 0, 0.17]],
        stretch: [[1.82, 0.05, 0.14], [3.3, 0, 0.14], [5.4, 0.04, 0.13], [7.15, 0, 0.1], [15.4, 0.05, 0.12], [16.6, 0, 0.12], [26.0, 0.06, 0.14], [29.0, 0.02, 0.12], [34.2, 0, 0.1], [40.3, 0.05, 0.14], [42.6, 0, 0.12]], poke: [[3.3, 0.045, 0.14], [5.4, 0, 0.1], [7.7, 0.03, 0.12], [9.2, 0, 0.1], [17.6, 0.03, 0.12], [18.8, 0, 0.1], [37.95, 0.04, 0.14], [40.3, 0, 0.1]],
        fluff: [[1.82, -0.1, 0.2], [3.3, 0.1, 0.3], [13.1, 0.75, 0.15], [15.2, 0.0, 0.3], [26.0, 0.55, 0.4], [28.9, 0.15, 0.3], [34.3, 0.9, 0.1], [35.5, 0.1, 0.4], [41.75, 1, 0.3], [42.6, 0.05, 0.3]], fan: [[12.9, 5, 0.12], [13.5, 0, 0.3], [20.4, 3, 0.3], [24.9, 6, 0.1], [25.6, 0, 0.3], [34.28, 6, 0.08], [34.8, 0, 0.3], [41.8, 2.2, 0.2], [42.6, 0, 0.2]], cock: [[10.3, -14, 0.3], [13.0, 24, 0.1], [13.8, 0, 0.3], [19.4, -16, 0.3], [24.9, 26, 0.1], [25.8, 4, 0.3], [34.27, 22, 0.08], [34.8, 0, 0.3]],
        fold: [[12.98, -0.1, 0.09], [13.35, 0, 0.2], [21.6, -0.04, 0.3], [22.9, -0.08, 0.6], [24.88, -0.16, 0.09], [25.35, 0, 0.25], [34.25, -0.1, 0.08], [34.6, 0, 0.2]], flap: [[12.98, 16, 0.09], [13.2, 0, 0.15], [24.88, 22, 0.09], [25.02, -5, 0.1], [25.16, 18, 0.09], [25.35, 0, 0.15]],
        open: [[9.9, 15, 0.07], [10.1, 3.5, 0.05], [12.97, 12, 0.05], [19.0, 15, 0.07], [19.2, 3.5, 0.05], [33.3, 6, 0.15], [33.65, 9, 0.15], [34.05, 13, 0.18], [34.3, 26, 0.06], [34.55, 0, 0.12], [36.6, 13, 0.06], [36.78, 0, 0.05], ...opened].sort((a, b) => a[0] - b[0]),
    },
    flicks: [[0.2, 'blink', 1, 0.15], [2.12, 'blink', 1, 0.15], [4.6, 'blink', 1, 0.16], [5.42, 'blink', 1, 0.15], [7.45, 'blink', 1, 0.12], [8.42, 'blink', 1, 0.16], [9.98, 'blink', 1, 0.2], [13.05, 'blink', 1, 0.3], [13.95, 'blink', 1, 0.14], [14.25, 'blink', 1, 0.14], [15.42, 'blink', 1, 0.15], [16.02, 'blink', 1, 0.15], [19.06, 'blink', 1, 0.2], [20.45, 'blink', 1, 0.4], [21.65, 'blink', 1, 0.45], [23.2, 'blink', 1, 1.2], [24.95, 'blink', 1, 0.18], [26.02, 'blink', 1, 0.15], [27.3, 'blink', 1, 0.5], [30.55, 'blink', 1, 0.14], [30.8, 'blink', 1, 0.14], [31.25, 'blink', 1, 0.15], [33.3, 'blink', 0.6, 0.9], [34.2, 'blink', 1, 0.5], [35.1, 'blink', 1, 0.15], [35.35, 'blink', 1, 0.14], [36.64, 'blink', 1, 0.18], [38.6, 'blink', 1, 0.16], [39.6, 'blink', 1, 0.16], [41.02, 'blink', 1, 0.15], [42.0, 'blink', 1, 0.5], [46.12, 'blink', 1, 0.15],
        [1.95, 'cock', 30, 0.26], [1.97, 'fold', -0.09, 0.16], [2.4, 'cock', 22, 0.24], [7.3, 'cock', 16, 0.22], [15.5, 'cock', 26, 0.25], [15.52, 'fold', -0.08, 0.15], [17.4, 'cock', 22, 0.24], [26.2, 'cock', 30, 0.26], [26.22, 'fold', -0.09, 0.16], [27.1, 'cock', 24, 0.24], [40.5, 'cock', 28, 0.26], [40.52, 'fold', -0.08, 0.15], [41.2, 'cock', 24, 0.24], [44.3, 'cock', 28, 0.25], [46.2, 'cock', 30, 0.26], [46.22, 'fold', -0.09, 0.16]],
    shakes: [[13.8, 14.35, 9, 14], [31.75, 32.5, 15, 12], [34.75, 35.3, 10, 14], [41.85, 42.5, 13, 14]],
};
/** How far it stands out of its hole, left to itself; how it sways there. */
const OUT = keyed([[0, 0, 0], [5.85, 0.1, 0.5], [6.4, 0.2, 0.5], [7.2, 0, 0.08], [9.25, 0.05, 0.4], [13.02, 0, 0.1], [18.1, 0.06, 0.4], [18.6, 0.09, 0.3], [25, 0, 0.1], [46.0, 0.1, 0.5], [46.5, 0.27, 0.6]]), SWAYS = keyed([[0, 0.9, 0], [9, 0.25, 0.1], [13, 0, 0.01], [14, 0.6, 0.5], [46, 0.8, 0.1]]);
/** root: the app's directory, if what it works out is to be kept. */
export function foraging(body, root) {
    const bird = perch(body, SPEC), bill = body.rig.bill, head = bird.index.head, at0 = body.bones[head].at;
    /** A place on its head (as it was made), in the world. */
    const onHead = (p, t) => { const q = bird.pose(t), v = app(q.M[head], p.map((c, i) => c - at0[i])); return [q.at[head][0] + v[0], q.at[head][1] + v[1], q.at[head][2] + v[2] + bird.gone(t)]; }, tip = (t) => { const q = bird.pose(t), v = app(q.M[head], bill); return [q.at[head][0] + v[0], q.at[head][1] + v[1], q.at[head][2] + v[2] + bird.gone(t)]; };
    /** In its hole: so much of it out, and that bending this way and that; the rest of it straight down. */
    const inHole = (t, out, sway, o) => { let a = 0, x = HOLE[0], y = -0.0, z = HOLE[2]; const n = 24, step = out / n, up = [[x, 0, z]]; for (let i = 0; i < n; i++) { const u = i / n; a = sway * u * (Math.sin(2.1 * t + 1.2 * u) + 0.5 * Math.sin(5.3 * t + 2 * u)); const b = sway * u * 0.8 * Math.sin(1.4 * t + 1 + u); x += step * Math.sin(b) * Math.cos(a); y += step * Math.cos(a) * Math.cos(b); z += step * Math.sin(a); up.push([x, y, z]); } for (let i = 0; i <= N; i++) { const s = i / N * LONG; if (s < out) { const f = (1 - s / out) * n, k = Math.min(n - 1, Math.floor(f)), w = f - k; for (let e = 0; e < 3; e++) o[4 * i + e] = mix(up[k][e], up[k + 1][e], w); } else { o[4 * i] = HOLE[0]; o[4 * i + 1] = out - s; o[4 * i + 2] = HOLE[2]; } o[4 * i + 3] = 1; } return o; };
    /** Held at one end by a bill and at the other by the ground: as long as it must be, and as much thinner. */
    const pulled = (t, o) => { const B = tip(t), d = B.map((v, e) => v - HOLE[e]), l = Math.hypot(...d), rest = 0.1 + 0.42 * l, m = Math.round(N * rest / LONG); for (let i = 0; i <= N; i++) { if (i <= m) { const u = 1 - i / m, w = 0.006 * Math.sin(Math.PI * u) * Math.sin(38 * t + 5 * u); for (let e = 0; e < 3; e++) o[4 * i + e] = HOLE[e] + d[e] * u; o[4 * i] += w; o[4 * i + 3] = mix(1, Math.sqrt(Math.min(1, rest / l)), Math.min(1, 6 * Math.min(u + 0.05, 1.1 - u))); } else { o[4 * i] = HOLE[0]; o[4 * i + 1] = -(i - m) / N * LONG; o[4 * i + 2] = HOLE[2]; o[4 * i + 3] = 1; } } return o; };
    // Loose: a chain from its bill, that has a will of its own; then thrown, and lying where it fell.
    const from = HELD[1][1], to = 35.15, DT = 1 / 240, K = Math.ceil((to - from) / DT), film = new Float32Array((K + 1) * 3 * (N + 1)), P = new Float64Array(3 * (N + 1)), Q = new Float64Array(3 * (N + 1)), G = SPEC.gravity * 0.62, seg = LONG / N;
    { const o = pulled(from, new Float32Array(4 * (N + 1))); for (let i = 0; i <= N; i++) for (let e = 0; e < 3; e++) P[3 * i + e] = Q[3 * i + e] = o[4 * i + e]; }
    const will = keyed([[0, 0.25, 0], [26, 1, 1], [29, 1.3, 0.6], [31.8, 0.5, 0.2], [32.6, 1.2, 0.4], [34.4, 0.35, 0.1]]), tickles = keyed([[0, 0, 0], [29.5, 1, 0.9], [31.8, 0.0, 0.15], [32.7, 1, 0.5], [34.2, 0, 0.05]]);
    // (The bird is there too: the worm goes round it, and drags over its feathers; only what is held in its bill is not kept off it.)
    const there = solid(body), THICK = 0.026, AGAINST = 3;
    // (It takes seconds to work out, and is the same each time: it is kept, until anything it comes from is changed.)
    const saved = root && `${root}/viewer/gone/robin_worm.worm`, key = saved && ['motion/forage.js', 'motion/against.js', 'motion/perch.js', 'bodies/birds.js', 'bodies/plume.js'].reduce((h, f) => { const text = fs.readFileSync(`${root}/${f}`, 'utf8'); for (let i = 0; i < text.length; i++) h = (Math.imul(31, h) + text.charCodeAt(i)) >>> 0; return h; }, 7);
    let was = false; if (saved && fs.existsSync(`${saved}.json`) && JSON.parse(fs.readFileSync(`${saved}.json`, 'utf8')).key === key) { const raw = fs.readFileSync(`${saved}.bin`); if (raw.byteLength === film.byteLength) { film.set(new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength))); was = true; } }
    for (let k = was ? K + 1 : 0; k <= K; k++) {
        if (k % 2 === 0 || Math.abs(from + k * DT - SNEEZE) < 0.25) { const T = from + (k + 1) * DT, q = bird.pose(T); there.put(q.M, q.at, [0, 0, bird.gone(T)], bird.fluff(T)); }
        const t = from + k * DT, held = t < SNEEZE, B = held ? tip(t + DT) : null, w = will(t)[0], c = tickles(t)[0], goal = c > 0.01 ? onHead([0.085 + 0.015 * Math.sin(3.1 * t), 0.985 + 0.018 * Math.sin(5.7 * t), 0.35], t) : null;
        film.set(P, 3 * (N + 1) * k); if (k === K) break; const let_go = !held && t - DT < SNEEZE;
        for (let i = 0; i <= N; i++) {
            const o = 3 * i, u = i / N, damp = P[o + 1] < 0.03 && !held ? 0.86 : 0.988, a = [34 * w * Math.sin(9 * u - 7 * t), 10 * w * Math.sin(7 * u - 4.4 * t), 34 * w * Math.cos(8 * u - 5.6 * t + 1)].map((v) => v * Math.sin(Math.PI * Math.min(1, 1.2 * u + 0.1)));
            a[1] -= G * (1 - 0.8 * c * u); if (goal && u > 0.6) for (let e = 0; e < 3; e++) a[e] += c * 900 * (u - 0.6) * (goal[e] - P[o + e]);
            for (let e = 0; e < 3; e++) { const v = (P[o + e] - Q[o + e]) * damp + (let_go ? [0.2, 2.1 - 1.2 * u, 2.5 - 0.7 * u][e] * DT : 0); Q[o + e] = P[o + e]; P[o + e] += Math.max(-0.03, Math.min(0.03, v)) + a[e] * DT * DT; }
        }
        for (let n = 0; n < 24; n++) {
            if (B) for (let e = 0; e < 3; e++) P[e] = B[e];
            for (let i = 0; i < N; i++) { const a = 3 * i, b = a + 3, d = [P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]], l = Math.hypot(...d) || 1e-6, s = (l - seg) / l, wa = held && i === 0 ? 0 : 0.5, wb = 1 - wa; for (let e = 0; e < 3; e++) { P[a + e] += wa * s * d[e]; P[b + e] -= wb * s * d[e]; } }
            // (It does not fold sharper than it can.)
            for (let i = 0; i + 3 <= N; i++) { const a = 3 * i, b = a + 9, d = [P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]], l = Math.hypot(...d) || 1e-6, least = 2.3 * seg; if (l < least) { const s = 0.5 * (l - least) / l; for (let e = 0; e < 3; e++) { if (!(held && i === 0)) P[a + e] += 0.5 * s * d[e]; P[b + e] -= 0.5 * s * d[e]; } } }
            if (!held) for (let i = 0; i <= N; i++) P[3 * i + 1] = Math.max(0.018, P[3 * i + 1]);
            // (Nor through itself.)
            if (n % 4 === 1) for (let i = 0; i + 5 <= N; i++) for (let j = i + 5; j <= N; j++) { const a = 3 * i, b = 3 * j, x = P[b] - P[a], y = P[b + 1] - P[a + 1], z = P[b + 2] - P[a + 2], l = x * x + y * y + z * z; if (l < 4 * THICK * THICK && l > 1e-12) { const s = 0.5 * (2 * THICK / Math.sqrt(l) - 1), wa = held && i === 0 ? 0 : s, wb = held && i === 0 ? 2 * s : s; P[a] -= wa * x; P[a + 1] -= wa * y; P[a + 2] -= wa * z; P[b] += wb * x; P[b + 1] += wb * y; P[b + 2] += wb * z; } }
            if (n % 4 === 3) for (let i = AGAINST; i <= N; i++) if (there.out(P, 3 * i, THICK) > 0) for (let e = 0; e < 3; e++) Q[3 * i + e] += 0.12 * (P[3 * i + e] - Q[3 * i + e]);
        }
    }
    if (saved && !was) { fs.writeFileSync(`${saved}.bin`, new Uint8Array(film.buffer)); fs.writeFileSync(`${saved}.json`, JSON.stringify({ key })); }
    // Home: along itself as it lies, over to its hole and down, its near end first, in strides.
    const lay = Array.from({ length: N + 1 }, (_, i) => [0, 1, 2].map((e) => film[3 * (N + 1) * K + 3 * i + e])), near = (p) => Math.hypot(p[0] - HOLE[0], p[2] - HOLE[2]), turn = near(lay[0]) > near(lay[N]), L2 = turn ? lay.slice().reverse() : lay, path = [...L2.slice().reverse()];   // (its far end .. its near end, and on)
    { const a = L2[0], d = near(a), b = L2[1], way = [a[0] - b[0], a[2] - b[2]], l = Math.hypot(...way) || 1, n = 24; for (let i = 1; i <= n; i++) { const u = i / n, k = 0.4 * d * u * (1 - u) ** 2 * 2; path.push([mix(a[0], HOLE[0], u * u * (3 - 2 * u)) + way[0] / l * k, mix(a[1], 0.0, ease(0.6, 1, u)) + 0.03 * Math.sin(Math.PI * u), mix(a[2], HOLE[2], u * u * (3 - 2 * u)) + way[1] / l * k]); } for (let i = 1; i <= 40; i++) path.push([HOLE[0], -i * 0.025, HOLE[2]]); }
    const run = [0]; for (let i = 1; i < path.length; i++) run.push(run[i - 1] + Math.hypot(...path[i].map((v, e) => v - path[i - 1][e]))); const begun = run[N], deep = run[N + 24] + LONG + 0.03 - begun, whole = begun;
    const along = (s) => { s = clamp(s, 0, run.at(-1) - 1e-4); let a = 0, b = run.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (run[m] > s) b = m; else a = m; } const u = (s - run[a]) / (run[b] - run[a] || 1); return path[a].map((v, e) => mix(v, path[b][e], u)); }, GONE = 36.72;
    const home = (t, o) => { const u = clamp((t - to) / (GONE - to)), go = deep * (0.25 * u * u + 0.75 * ease(0, 1, u)) + 0.012 * Math.sin(TAU * 5 * u) * Math.sin(Math.PI * u); for (let i = 0; i <= N; i++) { const q = turn ? i / N : 1 - i / N, s = whole * (q) + go + 0.012 * Math.sin(TAU * (2 * q - 5 * u)) * Math.sin(Math.PI * u), p = along(turn ? s : s); for (let e = 0; e < 3; e++) o[4 * i + e] = p[e]; o[4 * i + 3] = 1 + 0.16 * Math.sin(TAU * (2 * q - 5 * u)) * Math.sin(Math.PI * u); } return o; };
    const A = new Float32Array(4 * (N + 1));
    return {
        time: SPEC.time, bird, spec: SPEC, hole: HOLE, tip, N,
        worm(t, out) {
            if (t >= from && t <= to) { const f = (t - from) / DT, k = Math.min(K - 1, Math.floor(f)), u = f - k, w = 3 * (N + 1); for (let i = 0; i <= N; i++) { for (let e = 0; e < 3; e++) out[4 * i + e] = mix(film[w * k + 3 * i + e], film[w * (k + 1) + 3 * i + e], u); out[4 * i + 3] = 1; } return out; }
            if (t > to && t < GONE) return home(t, out);
            const k = HELD.reduce((v, [a, b]) => Math.max(v, ease(a, a + 0.06, t) * (b === from ? (t < b ? 1 : 0) : 1 - ease(b, b + 0.1, t))), 0); inHole(t, Math.max(1e-4, OUT(t)[0]), SWAYS(t)[0], out); if (k > 0) { pulled(t, A); for (let i = 0; i < A.length; i++) out[i] = mix(out[i], A[i], k); } return out;
        },
        // (It goes off, and the hole is still looked at.)
        middle: (t) => [0, mix(0.5, 0.36, ease(44, 46, t)), mix(1.62 + 0.3 * (Math.min(STAND, bird.gone(t)) - STAND), 2.0, ease(43.4, 45.5, t))],
    };
}
