// The keen's acts, whole: it, the lake, and where they are seen from. (motion.js says what they are.)
//   stage(scene, { act }) -> { time, film: [[act's time, camera]...], draw(t), eye(t, camera) -> [from, to, fov, how near it is sharp, how deep, how soft the rest], count }
import { V, clamp, smooth } from '../../bodies/vec.js';
import { kept } from '../../bodies/kept.js';
import { OF } from './body.js';
import { keen } from './look.js';
import { ACTS, FROM, RATE, bake } from './motion.js';
import { place } from './place.js';

export function stage(scene, opts = {}) {
    const name = ACTS[opts.act] ? opts.act : 'keen_sails', S = ACTS[name], LONG = S.time, act = kept(name, FROM, () => bake(name)), it = keen(scene, { ...opts, veils: act.veils }), here = place(scene, act, S), M = 16 * act.bones, m = new Float32Array(M), ev = opts.ev ?? 12.9;
    scene.setExposure({ mode: 'fixed', ev }); scene.setMSAA(8); here.breath.setShaderUniform('bright', 0.55 * 1.25 * 2 ** ev);
    const spot = (A, t, soft = 0) => { let s = [0, 0, 0], w = 0; for (let k = -8; k <= 8; k++) { const f = clamp((t + k * soft / 8) * RATE, 0, act.count - 1.001), i = Math.floor(f), u = f - i, g = Math.exp(-k * k / 20); for (let a = 0; a < 3; a++) s[a] += g * (A[3 * i + a] * (1 - u) + A[3 * i + 3 + a] * u); w += g; if (!soft) break; } return V.mul(s, 1 / w); }, ease = smooth;
    // (How much wind has gone by, for the snow it carries.)
    const gone = [0]; for (let i = 1; i <= LONG * 10 + 10; i++) gone.push(gone[i - 1] + 0.1 * S.wind(i / 10));
    /** Seen from beside it, going with it: from and to are from its breast, in the lake's own directions. */
    const beside = (from, to, fov, soft = 0.7) => (t) => { const c = spot(act.chest, t, soft), g = (v) => (typeof v === 'function' ? v(t) : v), at = [c[0], 0, c[2]]; return [V.add(at, g(from)), V.add(at, g(to)), g(fov)]; }, run = (a, b, p, q) => (t) => V.mix(p, q, ease(a, b, t));
    const SHOTS = { keen_sails: [
        [2.5, beside(run(0, 2.6, [-3.1, 0.62, 2.2], [-2.7, 0.50, 2.1]), [0, 0.22, 0.05], 33)],
        [4.35, beside(run(2.4, 4.3, [-0.62, 0.30, 1.42], [-0.66, 0.36, 1.36]), [0.13, 0.27, 0.45], 24, 0.2)],
        [9.3, beside(run(4.3, 9.3, [-2.7, 0.75, 3.2], [-3.3, 0.55, 2.0]), [0, 0.42, 0.10], 36)],
        [12.4, beside(run(9.3, 12.4, [-3.4, 0.42, 1.7], [-4.6, 0.36, 1.2]), [0, 0.80, -0.15], 42)],
        [14.6, beside(run(12.4, 14.6, [-2.75, 0.36, 2.55], [-2.45, 0.32, 2.35]), [0.05, 0.84, -0.05], 47, 0.35)],
        [17.6, beside(run(14.6, 17.6, [-6.6, 0.55, -3.2], [-6.2, 0.45, 2.6]), [0, 0.72, 0], 30)],
        // (It goes about round the one who looks, and what its runners throw goes over him.)
        [22.7, (t) => { const c = spot(act.chest, t, 0.25); const from = [15.6, 0.42, 133.6], to = [c[0], 0.66, c[2]]; return [from, to, clamp(360 / Math.PI * Math.atan(1.25 / V.len(V.sub(to, from))), 12, 44)]; }],
        [26.0, beside(run(22.6, 26, [-4.6, 0.38, -3.2], [-5.6, 0.40, -1.4]), [0, 0.78, 0], 36)],
        [30.1, beside(run(26, 30, [-3.2, 0.8, -4.2], [-1.6, 0.62, -3.0]), [0.15, 0.62, 0], 38, 0.9)],
        [99, (t) => { const n = V.mix(spot(act.nose, t, 0.25), spot(act.nose, 31.6, 0.3), ease(30.6, 31.6, t)); return [[n[0] + 0.30 - 0.10 * ease(30, 33, t), n[1] + 0.05, n[2] - 1.35], [n[0] - 0.14, n[1] + 0.03, n[2] + 0.02], 23]; }],
    ], keen_rings: [
        [3.6, (t) => { const c = spot(act.chest, t, 0.4); return [[-3.4, 0.62, 3.2], [0.85 * c[0], 0.36, 0.85 * c[2] + 0.15], 33]; }],
        [6.3, () => [[-1.55, 0.20, 1.02], [-0.06, 0.15, -0.10], 27]],
        [12.35, (t) => [[-2.6 + 0.3 * ease(6, 12.3, t), 1.55 + 0.9 * ease(6, 12.3, t), 1.5], [0, 0.12, 0], 42]],
        [14.4, (t) => [[-1.75, 0.13, 0.55 + 0.2 * ease(12, 14.4, t)], [0, 0.17, 0], 40]],
        [18.0, (t) => [[-3.3, 0.85 - 0.3 * ease(14.4, 18, t), 2.2], [0, 0.50 + 0.25 * ease(16.5, 18, t), 0], 38]],
        [21.2, (t) => [[-4.4 + 0.35 * ease(18, 21, t), 0.34, -0.9], [0, 0.90, -0.05], 32]],
        [25.6, (t) => { const n = spot(act.nose, 23, 0.4); return [[n[0] - 1.9, n[1] + 0.02, n[2] + 0.75 - 0.2 * ease(21, 25, t)], [n[0], n[1] - 0.02, n[2] - 0.28], 27]; }],
        [99, (t) => { const u = ease(26.4, 30, t); return [[-3.6 - 4.0 * u, 0.8 + 2.3 * u, 3.4 + 1.2 * u], [0, 0.55 - 0.1 * u, -0.1], 38]; }],
    ] }[name];
    const film = []; for (let f = 0; f < LONG * 60; f++) film.push([f / 60, 'film']);
    return { time: LONG, film, act, it, nodes: it.nodes, count: it.count, middle: (t) => V.add(spot(act.chest, t, 0.4), [0, 0.18, 0]), wide: name === 'keen_rings' ? 1.9 : 2.6,
        eye(t) { const [from, to, fov] = SHOTS.find(([until]) => t < until)[1](t), n = spot(act.nose, t), c = spot(act.chest, t), near = V.len(V.sub(n, from)), d = Math.min(near, V.len(V.sub(c, from)) - 0.1); return [from, to, fov, Math.max(0.4, d), near < 1.8 ? 0.55 : 2.2, near < 1.8 ? 2.2 : 0.7]; },
        seen(eye) { here.seen(eye); },
        destroy() { it.destroy(); here.destroy(); },
        draw(t) {
            const f = clamp(t * RATE, 0, act.count - 1.001), k = Math.floor(f), u = f - k, A = act.all, F = act.feel, g = (e) => F[8 * k + e] * (1 - u) + F[8 * k + 8 + e] * u; for (let i = 0; i < M; i++) m[i] = A[M * k + i] * (1 - u) + A[M * (k + 1) + i] * u;
            it.pose(m); it.sail(f, g(0), g(1), g(2), t); const q = S.at(t), s = Math.sin(q.yaw), c = Math.cos(q.yaw), w = [q.air[0] * c + q.air[1] * s, 0, -q.air[0] * s + q.air[1] * c], fast = V.len(w); it.blown(V.mul(w, Math.min(0.055, 0.6 / (fast + 1))), clamp(fast / 9));
            const j = clamp(t * 10, 0, gone.length - 2), i = Math.floor(j); here.at(t, { now: S.wind(t), gone: gone[i] + (gone[i + 1] - gone[i]) * (j - i) }, OF.head);
        } };
}
