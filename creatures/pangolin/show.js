// The pangolin's act, whole: it, its red earth, the fruit, and where it is seen from.
//   stage(scene, opts) -> { time, film: [[act's time, camera]...], draw(t), eye(t, camera) -> [from, to, fov, how near it is sharp, how deep, how soft the rest], count }
import { V, clamp, smooth } from '../../bodies/vec.js';
import { kept } from '../../bodies/kept.js';
import { AT, OF } from './body.js';
import { pangolin } from './look.js';
import { FROM, HOLE, LONG, RATE, TIMES, bake, breath, bristle, lid, licks, shaking } from './motion.js';
import { place } from './place.js';
export const TITLE = 'Dig for ants, and be frightened by a fruit';

const NEAR = { arm: ['leg1.1', [0, 0.02, 0], [0.75, 0.10, 0.20], 20], knee: ['leg0.1', [0, 0, 0], [0.75, 0.08, 0.20], 20], over: ['leg1.1', [0, 0.02, 0.02], [0.36, 0.50, -0.30], 20], heel: ['leg0.2', [0, 0.03, 0], [0.30, 0.12, -0.72], 20], inner: ['loin1', [0, -0.05, 0], [0.70, -0.02, 0.55], 24], flank: ['back', [0.05, 0, 0], [0.80, 0.30, 0.10], 24], face: ['head', [0, -0.01, 0.03], [0.42, 0.06, 0.28], 20], eye: ['lid+', [0, 0, 0], [0.42, 0.06, 0.20], 6] };

export function stage(scene, opts = {}) {
    const act = kept('pangolin_act', FROM, bake), it = pangolin(scene, opts), here = place(scene), M = 16 * act.bones, m = new Float32Array(M);
    scene.setExposure({ mode: 'fixed', ev: opts.ev ?? 13.3 }); scene.setMSAA(4);
    const at3 = (A, t) => { const f = clamp(t * RATE, 0, act.count - 1.001), k = Math.floor(f), u = f - k; return [0, 1, 2].map((e) => A[3 * k + e] * (1 - u) + A[3 * k + 3 + e] * u); }, soft = (A, t, w) => { let s = [0, 0, 0], all = 0; for (let k = -6; k <= 6; k++) { const g = Math.exp(-k * k / 12); s = V.add(s, V.mul(at3(A, clamp(t + k * w / 6, 0, LONG)), g)); all += g; } return V.mul(s, 1 / all); };
    const { HIT, BALL, OUT, UP, SHAKE, GO } = TIMES, SHOTS = [ // [until, t -> [from, to, how wide], true: its nose is what is sharp, and little else]
        [4.3, (t) => { const c = soft(act.heart, t, 0.8); return [[1.95 - 0.05 * t, 0.30, c[2] + 0.80 - 0.05 * t], [c[0], 0.150, c[2] - 0.10], 27]; }],
        [7.5, (t) => { const n = soft(act.nose, 6.6, 0.5); return [[0.62, 0.115, n[2] + 0.62 - 0.04 * (t - 4)], [0.02, 0.095, n[2] - 0.16], 25]; }, true],
        // (From over the lip of its hole: one sees it deepen, and a tongue go down it.)
        [11.7, (t) => [[0.98 - 0.02 * (t - 7.5), 0.50, HOLE[2] + 0.34], [0.03, 0.070, HOLE[2] - 0.12], 24]],
        [14.9, (t) => [[HOLE[0] + 0.36, 0.215, HOLE[2] + 0.13 - 0.010 * (t - 11.7)], [HOLE[0] - 0.005, 0.034, HOLE[2] - 0.030], 22], true],
        [20.6, (t) => { const u = smooth(BALL + 0.6, 20, t); return [[1.38 - 0.18 * u, 0.42 - 0.05 * u, 2.62], [0.020, 0.115, 1.80], 24]; }],
        [UP - 0.75, (t) => [[0.98 - 0.02 * (t - 20.6), 0.300, 2.30], [0.045, 0.105, 1.80], 25], true],
        [GO + 0.2, () => [[1.42, 0.27, 2.62], [0.03, 0.155, 1.86], 25]],
        [99, (t) => { const c = soft(act.heart, t, 1.0), u = smooth(GO, 30, t); return [[1.62, 0.30 + 0.05 * u, 2.05], [c[0] * 0.8, 0.13, c[2] - 0.02], 25 - 2 * u]; }],
    ];
    const film = []; for (let f = 0; f < LONG * 60; f++) film.push([f / 60, 'film']);
    return { time: LONG, film, act, it, count: it.count, nodes: it.nodes, middle: (t) => V.add(soft(act.heart, t, 0.5), [0, -0.05, -0.13]), wide: 1.08,
        // (From near by, and going with a part of it: arm, knee, inner, flank, face.)
        eye(t, camera) { const by = NEAR[camera]; if (by) { const k = Math.round(clamp(t * RATE, 0, act.count - 1)), [bone, off, from, fov] = by, p = AT[OF[bone]], o = M * k + 16 * OF[bone], at = V.add([0, 1, 2].map((e) => act.all[o + e] * p[0] + act.all[o + 4 + e] * p[1] + act.all[o + 8 + e] * p[2] + act.all[o + 12 + e]), off); return [V.add(at, from), at, fov, V.len(from), 1, 0]; } const [, shot, near] = SHOTS.find(([until]) => t < until), [from, to, fov] = shot(t), n = at3(act.nose, t), h = at3(act.heart, t), on = near ? n : V.mix(h, n, 0.5), d = V.len(V.sub(V.add(on, [0.03, 0, 0]), from)); return [from, to, fov, d, near ? 0.30 / d : 0.9, near ? 6 : 5]; },
        destroy() { it.destroy(); here.destroy(); },
        draw(t) {
            const f = clamp(t * RATE, 0, act.count - 1.001), k = Math.floor(f), u = f - k, A = act.all; for (let i = 0; i < M; i++) m[i] = A[M * k + i] * (1 - u) + A[M * (k + 1) + i] * u;
            const up = bristle(t), shake = shaking(t), b = 0.012 * breath(t); it.pose(m, { lid: lid(t), lift: (x, y, z, i) => { const own = 0.5 + 0.5 * Math.sin(i * 12.9898); return up * (0.55 + 0.9 * own) + b * smooth(-0.15, 0.05, z) + shake * 0.13 * Math.sin(2 * Math.PI * 6.4 * t * 2 - 9 * (0.4 - z) + 2.4 * own); } });
            const o = licks(t); if (o === null) it.tongue(null); else { const eats = t < TIMES.HIT && t > 11, from = at3(act.mouth, t), way = eats ? V.unit(V.mix(at3(act.ahead, t), [0.10 * Math.sin(2.3 * t), -1, -0.1], 0.62)) : at3(act.ahead, t), long = (eats ? 0.090 : 0.045) * o + 0.004, wag = 0.006 * Math.sin(19 * t); it.tongue((q) => V.add(from, V.add(V.mul(way, long * q), [wag * q * q, (eats ? -0.034 * o : -0.020 * o) * q * q, 0]))); }
            here.draw(t);
        } };
}
