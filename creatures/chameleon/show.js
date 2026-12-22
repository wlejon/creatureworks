// The chameleon's act, whole: it, its bough, the fly, and where it is seen from.
//   stage(scene, opts) -> { time, film: [[act's time, camera]...], draw(t), eye(t, camera) -> [from, to, fov, how near it is sharp], count }
import { V, clamp, smooth } from '../../bodies/vec.js';
import { kept } from '../../bodies/kept.js';
import { chameleon } from './look.js';
import { LONG, RATE, TIMES, bake, fly, out, shown } from './motion.js';
import { place } from './place.js';
export const TITLE = 'Hunt, and be pleased about it';

export function stage(scene, opts = {}) {
    const ev = opts.ev ?? 13.9, act = kept('chameleon_act', ['creatures/chameleon/motion.js', 'creatures/chameleon/body.js', 'bodies/vec.js'], bake), it = chameleon(scene, opts), M = 16 * act.bones, here = place(scene, { white: 1.25 * 2 ** ev });
    scene.setExposure({ mode: 'fixed', ev }); scene.setMSAA(8);
    const at3 = (A, t) => { const f = clamp(t * RATE, 0, act.count - 1.001), k = Math.floor(f), u = f - k; return [0, 1, 2].map((e) => A[3 * k + e] * (1 - u) + A[3 * k + 3 + e] * u); }, soft = (A, t, w) => { let s = [0, 0, 0], all = 0; for (let k = -6; k <= 6; k++) { const g = Math.exp(-k * k / 12); s = V.add(s, V.mul(at3(A, clamp(t + k * w / 6, 0, LONG)), g)); all += g; } return V.mul(s, 1 / all); };
    const seat = fly(TIMES.FIRE, null).at, ease = smooth;
    const SHOTS = [
        [4.55, (t) => { const c = soft(act.heart, t, 0.8), d = 2.75 - 0.10 * t; return [[d, c[1] + 0.22, c[2] + 0.72], [0, c[1] - 0.045, c[2] - 0.08], 27]; }],
        [7.55, (t) => { const n = soft(act.nose, 6, 0.4); return [[0.80, n[1] + 0.07, n[2] + 0.62 - 0.05 * (t - 4.5)], [0.02, n[1] + 0.014, n[2] - 0.155], 21]; }],
        [9.02, (t) => { const n = soft(act.nose, 7.8, 0.3); return [[2.85, n[1] + 0.10, n[2] + 0.62], [0, n[1] - 0.02, n[2] + 0.56], 31]; }],
        [11.0, (t) => { const n = soft(act.nose, 10, 0.5); return [[0.95, n[1] + 0.04, n[2] + 0.38], [0, n[1] - 0.005, n[2] - 0.13], 22]; }],
        [13.45, (t) => { const n = soft(act.nose, 12, 0.4), u = ease(11.0, 13.4, t); return [[2.05 + 0.25 * u, n[1] + 0.16, n[2] - 0.05 - 0.62 * u], [0, n[1] - 0.085, n[2] - 0.22 - 0.42 * u], 23 + 4 * u]; }],
        [99, (t) => { const n = soft(act.nose, 14, 0.4), u = ease(13.4, 16, t); return [[1.42 - 0.16 * u, n[1] + 0.045, n[2] + 0.30], [0, n[1] - 0.045 - 0.03 * u, n[2] - 0.17], 23]; }],
    ];
    const VIEWS = { film: (t) => SHOTS.find(([until]) => t < until)[1](t), slow: () => { const n = soft(act.nose, 8.4, 0.2); return [[1.75, n[1] + 0.05, n[2] + 1.05], [0, n[1] + 0.005, n[2] + 0.60], 33]; } };
    const film = []; for (let f = 0; f < LONG * 60; f++) film.push([f / 60, 'film']); for (let f = 0; f < 10.4 * 60; f++) { const u = f / 624; film.push([8.18 + 0.82 * (0.25 * u + 0.75 * u * u * (3 - 2 * u) * 0.5 + 0.375 * u), 'slow']); }
    const m = new Float32Array(M);
    return { time: LONG, film, act, it, count: it.count, nodes: it.nodes, middle: (t) => V.add(soft(act.heart, t, 0.6), [0, -0.05, -0.05]), wide: 1.9,
        eye(t, camera = 'film') { const [from, to, fov] = VIEWS[camera](t), n = at3(act.nose, t), d = V.len(V.sub(V.add(n, [0.03, 0, -0.14]), from)); return [from, to, fov, d, 0.55]; },
        destroy() { it.destroy(); here.destroy(); },
        draw(t) {
            const f = clamp(t * RATE, 0, act.count - 1.001), k = Math.floor(f), u = f - k, A = act.all; for (let i = 0; i < M; i++) m[i] = A[M * k + i] * (1 - u) + A[M * (k + 1) + i] * u;
            it.pose(m); it.show(shown(t));
            // Its tongue: from its throat to the fly, straight as it goes, slack as it comes home.
            const o = out(t), root = at3(act.mouth, t), nose = at3(act.nose, t), lips = V.add(nose, [0, -0.022, -0.020]); let tip = null;
            if (o === null) it.tongue(null); else { const goal = V.add(seat, [0, 0.016, -0.012]); tip = V.mix(lips, goal, o); const long = V.len(V.sub(tip, root)), club = Math.min(0.5, 0.060 / long), home = t > TIMES.FIRE + 0.10 ? 1 : 0, sag = home * 0.16 * Math.sin(Math.PI * clamp(o)) * (1 - 0.3 * o);
                it.tongue((q) => { const p = V.mix(root, tip, q); p[1] -= sag * Math.sin(Math.PI * q) * q; p[0] += 0.25 * sag * Math.sin(2 * Math.PI * q) * q; return p; }, (q) => { const c = clamp((q - 1 + club) / club), bulb = 0.0135 * Math.sqrt(Math.max(0, 1 - (2 * clamp(c, 0.18, 1) - 1) ** 2 * (c > 0.5 ? 1 : 0.55))); return Math.max(0.0045 + 0.0030 * (1 - o), c > 0.02 ? bulb * smooth(0, 0.25, c) : 0) * (q > 0.999 ? 0.2 : 1); }); }
            here.fly(fly(t, tip ?? lips), t);
        } };
}
