// The fox's act, whole: it walks over snow at the end of a day, stops with a foot up, hears a mouse under it, leaps and goes in head first, comes out, shakes, and sees that it was watched.
//   stage(scene, opts) -> { time, film: [[act's time, camera]...], draw(t), eye(t, camera) -> [from, to, fov, how near it is sharp, how deep, how soft the rest], count }
import { V, clamp, smooth } from '../../bodies/vec.js';
import { kept } from '../../bodies/kept.js';
import { drawFox } from './look.js';
import { bake, RATE, LONG } from './motion.js';
import { winter } from './place.js';
export const TITLE = 'Hunt a mouse under the snow';

export function stage(scene, opts = {}) {
    const made = [], keep = (f) => (o) => { const n = scene[f](o); made.push(n); return n; }, all = Object.fromEntries(['createLight', 'createMesh', 'createSkinnedMesh', 'createInstancedMesh'].map((f) => [f, keep(f)]));
    for (const f of ['setAtmosphere', 'setBloom']) all[f] = (o) => scene[f](o);
    const act = kept('fox_act', ['creatures/fox/motion.js', 'creatures/fox/body.js'], bake), here = winter(all), it = drawFox(all, { hairs: 0.8, ...opts }), M = 16 * act.bones, m = new Float32Array(M); here.throws(act);
    scene.setExposure({ mode: 'fixed', ev: opts.ev ?? 12.9 }); scene.setMSAA(8);
    const spot = (A, t, soft = 0) => { let s = [0, 0, 0], w = 0; for (let k = -6; k <= 6; k++) { const f = clamp(Math.round((t + k * soft / 6) * RATE), 0, act.count - 1), g = Math.exp(-k * k / 12); for (let a = 0; a < 3; a++) s[a] += g * A[3 * f + a]; w += g; } return V.mul(s, 1 / w); }, ease = smooth;
    const SHOTS = [
        [3.42, (t) => { const c = spot(act.chest, t, 0.5); return [[2.35 - 0.10 * t, 0.36, c[2] + 0.95], [0, 0.25, c[2] - 0.02], 25]; }],
        [5.20, (t) => { const n = spot(act.nose, 4.3, 0.3); return [[1.02 - 0.05 * (t - 3.4), n[1] + 0.03, n[2] + 0.80], [0, n[1] + 0.012, n[2] - 0.10], 16.5]; }],
        [9.42, (t) => { const u = ease(6.2, 7.3, t); return [[3.35, 0.42, 3.05], [0, 0.50 - 0.09 * ease(7.3, 8.0, t), 2.30 + 0.66 * u], 27 - 5 * ease(7.35, 9.2, t)]; }],
        [11.80, (t) => { const c = spot(act.chest, t, 0.25); return [[1.55, 0.40, 4.35], [0, c[1] + 0.03, c[2] + 0.02], 26]; }],
        [99, (t) => { const n = spot(act.nose, 13.6, 0.3), d = 1.30 - 0.18 * ease(12.0, 14.5, t); return [[n[0] + d * 0.905, n[1] + 0.02, n[2] + d * 0.42], [n[0] - 0.055, n[1] + 0.012, n[2] - 0.045], 14.5]; }],
    ];
    // (Its film: the act, then its leap at a quarter of the speed.)
    const film = []; for (let f = 0; f < LONG * 60; f++) film.push([f / 60, 'film']); for (let f = 0; f < 1.75 * 4 * 60; f++) film.push([6.15 + f / 240, 'slow']);
    return { time: LONG, film, act, it, nodes: it.nodes, count: it.strands, middle: (t) => spot(act.chest, t), wide: 1.5,
        eye(t, camera = 'film') { const [from, to, fov] = camera === 'slow' ? [[1.75, 0.20, 4.75], [0, 0.56, 2.55], 33] : SHOTS.find(([until]) => t < until)[1](t), n = spot(act.nose, t), near = V.len(V.sub(n, from)) < 1.7, d = V.len(V.sub(V.mix(n, spot(act.chest, t), near ? 0.12 : 0.5), from)); return [from, to, fov, d, (near ? 0.8 : 2.2) / (0.9 * d), 1.5]; },
        destroy() { for (const n of made) n.destroy(); },
        draw(t) {
            const f = clamp(t * RATE, 0, act.count - 1.001), k = Math.floor(f), u = f - k, A = act.all; for (let i = 0; i < M; i++) m[i] = A[M * k + i] * (1 - u) + A[M * (k + 1) + i] * u;
            it.pose(m); it.coat([0, 1, 2].map((i) => act.coat[3 * k + i] * (1 - u) + act.coat[3 * (k + 1) + i] * u), smooth(9.2, 9.4, t) * (1 - 0.84 * smooth(10.6, 11.4, t))); here.at(t);
        } };
}
