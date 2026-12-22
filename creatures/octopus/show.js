// The octopus's act, whole: a stone on a reef opens an eye; the stone goes out of its skin, and it gets up and walks over the sand on its arms; one of them goes down a hole to feel what is there;
// somebody lives in it, and bites, and it blanches and is gone behind its ink, back to where it was; there is a stone there.
//   stage(scene, opts) -> { time, film: [[act's time, camera]...], draw(t), eye(t, camera) -> [from, to, fov, how near it is sharp, how deep, how soft the rest], count }
import { V, clamp, keys, smooth } from '../../bodies/vec.js';
import { kept } from '../../bodies/kept.js';
import { octopus } from './look.js';
import { HOLE, HOME } from './ground.js';
import { CUTS, FROM, GROUND, LONG, RATE, WHEN, bake, breath } from './motion.js';
import { land, reef } from './place.js';
export const TITLE = 'A stone that got up';

// ── What its skin does ───────────────────────────────────────────────────────
/** What shows by itself: its own colour coming out from its eyes; its points; a cloud that goes over it as it walks; how it blanches, and how that goes out of it. */
const SKIN = {
    front: keys([0, 0], [WHEN.colour, 0], [WHEN.colour + 0.5, 0.18], [WHEN.colour + 2.3, 1], [WHEN.down + 1.2, 1], [WHEN.down + 1.21, 1], [WHEN.stone - 0.4, 0.86], [WHEN.stone + 1.5, 0]),
    stand: keys([0, 1], [WHEN.colour + 0.6, 1], [WHEN.colour + 1.9, 0.06], [15.6, 0.0], [17.5, 0.30], [22.7, 0.25], [22.95, 0], [WHEN.down + 1.0, 0], [WHEN.stone + 0.4, 0.55], [WHEN.stone + 2.0, 1]),
    pale: keys([0, 0], [WHEN.white - 0.06, 0], [WHEN.white + 0.16, 1], [WHEN.gone + 0.3, 1], [WHEN.gone + 1.2, 0.55], [WHEN.down, 0.62], [WHEN.down + 1.6, 0]),
    dark: keys([0, 0], [WHEN.gone + 0.25, 0], [WHEN.gone + 0.8, 0.75], [WHEN.down - 0.2, 0.25], [WHEN.down + 1.5, 0]),
    blush: keys([0, 0], [16.6, 0], [18.2, 0.55], [19.4, 0.25], [20.8, 0.7], [22.6, 0.4], [22.9, 0]),
    lid: keys([0, 0.93], [WHEN.eye, 0.93], [WHEN.eye + 0.55, 0.30], [WHEN.eye + 0.9, 0.36], [WHEN.eye + 1.4, 0], [28.8, 0], [30.0, 0.35], [30.5, 0.28], [32.0, 0.93], [LONG, 0.93]),
    slit: keys([0, 0.10], [WHEN.eye + 0.5, 0.42], [WHEN.eye + 1.7, 0.14], [WHEN.bite, 0.2], [WHEN.white, 0.95], [WHEN.gone + 1.5, 0.75], [27.5, 0.45], [29.5, 0.12]),
};
/** A dark band runs over it from its mantle's end to its arms', again and again, as it goes over the sand. */
const cloud = (t) => { for (const [a, long] of [[11.4, 1.7], [13.7, 1.3]]) if (t >= a && t < a + long) return -0.2 + 1.5 * (t - a) / long; return -1; };

export function stage(scene, opts = {}) {
    const act = kept('octopus_act', FROM, bake), here = reef(scene, act), it = octopus(scene, { bare: false }), M = 16 * act.bones, m = new Float32Array(M), mean = new Float32Array(M);
    scene.setExposure({ mode: 'fixed', ev: opts.ev ?? 14.1 }); scene.setMSAA(8);
    const spot = (A, t, soft = 0) => { let s = [0, 0, 0], w = 0; for (let k = -6; k <= 6; k++) { const f = clamp(Math.round((t + k * soft / 6) * RATE), 0, act.count - 1), g = Math.exp(-k * k / 12); for (let a = 0; a < 3; a++) s[a] += g * A[3 * f + a]; w += g; } return V.mul(s, 1 / w); };
    const home = [HOME[0], GROUND(...HOME) + 0.04, HOME[1]], hole = [HOLE.at[0], GROUND(HOLE.at[0] - 2 * HOLE.r, HOLE.at[1]), HOLE.at[1]], eyes = (t, soft) => spot(act.eyes, t, soft), chest = (t, soft) => spot(act.chest, t, soft);
    const wide = (t) => { const e = eyes(t, 0.5), u = smooth(19.7, 23, t); return [[0.10 + 0.02 * u, 0.215, 0.86 - 0.05 * u], [0.40, 0.145, 0.05], 32, V.add(e, [0, 0, 0.02])]; };
    const SHOTS = [
        // Two stones and some sand. One of them breathes.
        [WHEN.eye - 0.1, (t) => { const u = smooth(-1, WHEN.eye + 1, t); return [[-0.18 - 0.06 * u, 0.30 - 0.03 * u, 0.86 - 0.10 * u], [-0.58, 0.095, -0.03], 30, V.add(home, [0, 0.05, 0.05])]; }],
        // It has an eye.
        [WHEN.rise + 0.5, (t) => { const e = eyes(t, 0.25), u = smooth(4.4, WHEN.rise + 0.9, t); return [V.add(eyes(WHEN.eye), [0.075 + 0.13 * u, 0.055 + 0.05 * u, 0.235 + 0.22 * u]), V.add(e, [-0.010, -0.002, 0]), 19 + 8 * u, V.add(e, [0, 0, 0.022])]; }],
        // It gets up, and goes.
        [10.2, (t) => { const c = chest(t, 0.5), u = smooth(8.6, 11, t); return [[-0.08 + 0.10 * u, 0.235, 0.74 + 0.06 * u], [c[0] + 0.10 + 0.05 * u, 0.125, c[2]], 33, c]; }],
        [WHEN.there + 0.7, (t) => { const c = chest(t, 0.7), f = chest(t - 0.4, 1.1); return [[f[0] + 0.52, 0.105, 0.74], [c[0] + 0.045, 0.085, c[2]], 34, c]; }],
        // Its arm goes over the shelf to the hole.
        [19.75, (t) => { const u = smooth(16.3, 19.8, t); return [[0.44 - 0.02 * u, hole[1] + 0.245 - 0.02 * u, 0.42 - 0.03 * u], [hole[0] - 0.055 + 0.03 * u, hole[1] + 0.006, hole[2] - 0.01], 27 - 3 * u, V.add(hole, [-0.02, 0.01, 0])]; }],
        [WHEN.looks - 0.1, (t) => wide(t)],
        // Somebody lives there.
        [WHEN.bite + 0.36, (t) => { const u = smooth(WHEN.looks, WHEN.bite, t); return [[0.505, hole[1] + 0.205 - 0.012 * u, 0.275 - 0.012 * u], [hole[0] - 0.022, hole[1] - 0.004, hole[2] - 0.004], 24, V.add(hole, [0, -0.012, 0])]; }],
        [WHEN.gone + 0.22, (t) => wide(t)],
        // Gone.
        [WHEN.down - 0.05, (t) => { const c = chest(Math.max(t, WHEN.gone + 0.25), 0.30), u = smooth(WHEN.gone, WHEN.down, t); return [[0.02 - 0.26 * u, 0.24 + 0.03 * u, 1.22], [0.84 * c[0] + 0.07 - 0.10 * u, 0.045 + 0.66 * c[1], 0.0], 32, c]; }],
        // There is a stone there.
        [99, (t) => { const u = smooth(27.2, 30.6, t), c = chest(t, 0.4), e = eyes(LONG - 0.5); return [V.mix([-0.21, 0.27, 0.84], V.add(e, [0.155, 0.095, 0.40]), u), V.mix([c[0] + 0.05, 0.110, c[2]], V.add(e, [-0.008, 0.008, 0]), u), 33 - 10 * u, V.mix(V.add(c, [0, 0, 0.03]), V.add(e, [0, 0, 0.02]), u)]; }],
    ];
    const film = []; for (let f = 0; f < LONG * 60; f++) if (!CUTS.some(([a, b]) => f / 60 >= a && f / 60 < b)) film.push([f / 60, 'film']);
    const NEAR = { eye: (t) => { const e = eyes(t); return [V.add(e, [0.06, 0.05, 0.25]), e, 20, V.add(e, [0, 0, 0.02])]; }, wide: (t) => { const c = chest(t, 0.4); return [V.add(c, [0.25, 0.45, 1.15]), c, 38, c]; }, high: (t) => { const c = chest(t, 0.4); return [V.add(c, [0.02, 1.35, 0.5]), c, 38, c]; }, web: (t) => { const c = V.add(chest(t, 0.4), [0, -0.055, 0]); return [V.add(c, [0.05, 0.07, 0.34]), c, 30, V.add(c, [0, 0, 0.05])]; }, head: (t) => { const e = eyes(t); return [V.add(e, [0.10, 0.045, 0.16]), e, 24, V.add(e, [0, 0, 0.02])]; }, hole: () => [[hole[0] - 0.12, hole[1] + 0.16, hole[2] + 0.30], hole, 28, hole], behind: (t) => { const c = chest(t, 0.4); return [V.add(c, [-0.5, 0.35, -0.75]), c, 38, c]; } };
    return { time: LONG, film, act, it, nodes: it.nodes, count: it.count, middle: (t) => chest(t), wide: 0.55,
        eye(t, camera = 'film') { const [from, to, fov, at] = NEAR[camera] ? NEAR[camera](t) : SHOTS.find(([until]) => t < until)[1](t); from[1] = Math.max(from[1], land(from[0], from[2]) + 0.03); const d = V.dot(V.sub(at, from), V.unit(V.sub(to, from))); return [from, to, fov, Math.max(0.08, d), 0.55, 6]; },
        seen: (eye) => here.seen(eye), destroy() { it.destroy(); here.destroy(); },
        draw(t) { const f = clamp(t * RATE, 0, act.count - 1.001), k = Math.floor(f), u = f - k, A = act.all; for (let i = 0; i < M; i++) m[i] = A[M * k + i] * (1 - u) + A[M * (k + 1) + i] * u; mean.fill(0); for (let e = 0; e <= 12; e++) { const o = M * Math.max(0, k - e); for (let i = 0; i < M; i++) mean[i] += A[o + i] / 13; } it.pose(m, mean); for (const [name, of] of Object.entries(SKIN)) it.tell(name, of(t)); it.tell('stone', 1); it.tell('cloud', cloud(t)); it.tell('gape', clamp(breath(t))); it.tell('time', t); it.tell('sun', here.sun); here.at(t); } };
}
