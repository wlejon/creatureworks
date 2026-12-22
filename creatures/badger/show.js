// The badger's act, whole: it comes through a beech wood at evening, smells something under a flat stone, digs, gets its
// nose under and heaves; the stone falls back; it tries again, and the stone goes over. All that for one grub.
//   stage(scene, opts) -> what viewer/film.js and the viewer ask of one that stages itself (GUIDE.md)
import { V, clamp, smooth } from '../../bodies/vec.js';
import { kept } from '../../bodies/kept.js';
import { badger } from './look.js';
import { LONG, T, THUD } from './act.js';
import { FROM, RATE, bake } from './motion.js';
import { place } from './place.js';
export const TITLE = 'Turn a stone over';

export function stage(scene, opts = {}) {
    const act = kept('badger_act', FROM, bake), it = badger(scene, opts), here = place(scene, act), M = 16 * act.bones, m = new Float32Array(M); scene.setExposure({ mode: 'fixed', ev: opts.ev ?? 12.65 }); it.nodes.wet.setShaderUniform('white', 1.25 * 2 ** (opts.ev ?? 12.65)); scene.setMSAA(8);
    const spot = (A, t, soft = 0) => { const s = [0, 0, 0]; let w = 0; for (let k = -8; k <= 8; k++) { const f = clamp(Math.round((t + k * soft / 8) * RATE), 0, act.count - 1), g = Math.exp(-k * k / 24); for (let a = 0; a < 3; a++) s[a] += g * A[3 * f + a]; w += g; } return V.mul(s, 1 / w); }, ease = smooth, mix = (a, b, u) => a + (b - a) * u;
    /** A knock that the ground gives the camera when the stone comes down. */
    const knock = (t) => { let y = 0; for (const h of THUD) if (t > h) y += 0.0035 * Math.exp(-9 * (t - h)) * Math.sin(70 * (t - h)); return y; };
    const SHOTS = [
        // It comes: low, from ahead of it, the stone before us.
        [T.stop + 0.1, (t) => { const n = spot(act.nose, t, 0.7), u = ease(0, 5.6, t); return [[mix(0.62, 0.95, u), mix(0.17, 0.24, u), mix(1.10, 0.92, u)], [mix(-0.10, 0, u), 0.115, mix(n[2] - 0.12, n[2] - 0.10, u)], mix(19, 25, u), n]; }],
        // Its nose at the stone's foot.
        [T.digs - 0.05, (t) => { const n = spot(act.nose, t, 0.35); return [[0.78, 0.17 + 0.02 * ease(7.5, 8.6, t), 0.46], [0.0, mix(0.085, 0.125, ease(7.6, 8.1, t)), n[2] - 0.075], 21, n]; }],
        // It digs, the earth thrown back.
        [12.75, (t) => { const u = ease(8.8, 12.6, t); return [[1.34 - 0.10 * u, 0.24, -0.02 - 0.10 * u], [0, 0.125, -0.27], 26, [0.07, 0.10, -0.16]]; }],
        // The first heave, from beside the stone; how it falls back, and what it makes of that.
        [T.shakes - 0.15, (t) => { const u = ease(12.8, 16, t); return [[0.93 - 0.05 * u, 0.13 + knock(t), 0.50 - 0.05 * u], [0, 0.105, -0.13], 27, [0.03, 0.08, -0.02]]; }],
        [T.again - 0.15, (t) => { const n = spot(act.nose, t, 0.5); return [[0.56, 0.225, 0.62], [n[0] * 0.5 - 0.01, 0.165, n[2] - 0.075], 21, n]; }],
        // The second: all of it.
        [25.9, (t) => { const u = ease(20, 24.5, t); return [[1.42, 0.19 + knock(t), 0.46 + 0.14 * u], [0, 0.140 + 0.02 * u, mix(-0.20, 0.10, u)], 25.5,[0.05, 0.14, mix(-0.10, 0.05, u)]]; }],
        // What was there.
        [28.62, (t) => { const n = spot(act.nose, t, 0.5); return [[0.66, 0.21, 0.40], [0.0, mix(0.074, 0.050, ease(26.2, 27.5, t)), 0.150], 22, V.mix(n, [0.0, 0, 0.216], 0.6)]; }],
        [99, (t) => { const n = spot(act.nose, 30.2, 0.8), u = ease(28.6, 33.6, t); return [[mix(0.88, 0.76, u), 0.235, mix(0.86, 0.80, u)], [mix(0.02, 0.0, u), mix(0.150, 0.168, ease(28.6, 29.5, t)), n[2] - 0.10], mix(19.5, 17.5, u), spot(act.nose, t, 0.3)]; }],
    ];
    const film = Array.from({ length: LONG * 60 }, (_, f) => [f / 60, 'film']);
    // (The card's own encoder laid green and red into its coat between one whole picture and the next: so 'vp9'.)
    return { time: LONG, film, codec: 'vp9', act, it, nodes: it.nodes, count: it.count, wide: 0.75, middle: (t) => V.add(spot(act.chest, t, 0.2), [0, -0.03, -0.06]),
        eye(t) { const [from, to, fov, on] = SHOTS.find(([until]) => t < until)[1](t), d = V.len(V.sub(on, from)); return [from, to, fov, d, 0.60 / (0.9 * d) * Math.min(1.6, d), 5]; },
        destroy() { it.destroy(); here.destroy(); },
        draw(t) {
            const f = clamp(t * RATE, 0, act.count - 1.001), k = Math.floor(f), u = f - k, A = act.all; for (let i = 0; i < M; i++) m[i] = A[M * k + i] * (1 - u) + A[M * (k + 1) + i] * u;
            it.pose(m); it.coat([0, 1, 2].map((i) => act.coat[3 * k + i] * (1 - u) + act.coat[3 * (k + 1) + i] * u), ...((soil) => [soil, soil * (1 - 0.95 * smooth(T.licks + 0.2, T.licks + 0.45, t))])(smooth(9.2, 12.6, t) * (1 - 0.50 * smooth(T.shakes, T.shakes + 0.8, t)) + 0.30 * smooth(20.6, 23, t))); here.at(t);
        } };
}
