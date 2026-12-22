// The chameleon's act, whole: it, its bough, the flies, and where it is seen from.
//   stage(scene, opts) -> { time, film: [[act's time, camera]...], draw(t), eye(t, camera) -> [from, to, fov, how near it is sharp], count }
import { V, clamp, smooth } from '../../bodies/vec.js';
import { kept } from '../../bodies/kept.js';
import { chameleon } from './look.js';
import { FROM, LONG, RATE, SEAT, TIMES, bake, bough, fly, out, shown } from './motion.js';
import { place } from './place.js';
export const TITLE = 'Hunt, and be pleased about it';

export function stage(scene, opts = {}) {
    const ev = opts.ev ?? 13.9, act = kept('chameleon_act', FROM, bake), it = chameleon(scene, opts), M = 16 * act.bones, here = place(scene, { white: 1.25 * 2 ** ev });
    scene.setExposure({ mode: 'fixed', ev }); scene.setMSAA(8);
    const at3 = (A, t) => { const f = clamp(t * RATE, 0, act.count - 1.001), k = Math.floor(f), u = f - k; return [0, 1, 2].map((e) => A[3 * k + e] * (1 - u) + A[3 * k + 3 + e] * u); }, soft = (A, t, w) => { let s = [0, 0, 0], all = 0; for (let k = -6; k <= 6; k++) { const g = Math.exp(-k * k / 12); s = V.add(s, V.mul(at3(A, clamp(t + k * w / 6, 0, LONG)), g)); all += g; } return V.mul(s, 1 / all); };
    const { HIT, IN } = TIMES, n = (t, w = 0.5) => soft(act.nose, t, w), h = (t, w = 0.9) => soft(act.heart, t, w), shot = (t, a, b, from, to) => { const u = clamp((t - a) / (b - a)), v = u * u * (3 - 2 * u) * 0.6 + 0.4 * u; return [V.mix(from[0], to[0], v), V.mix(from[1], to[1], v), from[2] + (to[2] - from[2]) * v, to[3]]; };
    // Each: until when, from where, and what is to be sharp (else its near eye).
    const SHOTS = [
        // It comes along its bough, all of it, its tail too.
        [5.5, (t) => { const c = h(t, 1.4); return shot(t, 0, 5.5, [[2.65, c[1] + 0.20, c[2] + 0.52], [0, c[1] - 0.060, c[2] - 0.17], 26], [[2.30, c[1] + 0.12, c[2] + 0.66], [0, c[1] - 0.060, c[2] - 0.15], 26]); }],
        // Its hand, from low before it: it lets go, feels, and takes hold.
        [8.45, (t) => { const b = bough(0.62); return shot(t, 5.5, 8.45, [[0.62, b[1] + 0.05, 1.10], [0.02, b[1] + 0.085, 0.37], 24, [0.0, b[1] + 0.05, 0.42]], [[0.60, b[1] + 0.07, 1.16], [0.02, b[1] + 0.085, 0.43], 24, [0.0, b[1] + 0.05, 0.45]]); }],
        // Its face: each eye by itself, then one, then both.
        [13.3, (t) => { const c = n(11.5, 1.5); return shot(t, 8.45, 13.3, [[0.60, c[1] + 0.06, c[2] + 0.88], [0.00, c[1] - 0.030, c[2] - 0.12], 23], [[0.42, c[1] + 0.045, c[2] + 0.82], [0.00, c[1] - 0.010, c[2] - 0.09], 21, V.add(c, [0.03, 0.03, -0.12])]); }],
        // It leans out from its hind feet and its tail; the fly on its leaf before it.
        [18.35, (t) => { const c = n(16, 2.5); return shot(t, 13.3, 18.35, [[3.0, c[1] + 0.16, c[2] - 0.02], [0, c[1] - 0.075, c[2] - 0.16], 29], [[2.7, c[1] + 0.10, c[2] + 0.06], [0, c[1] - 0.075, c[2] - 0.06], 31]); }],
        // Its mouth comes open, and its tongue is ready in it.
        [20.75, (t) => { const c = n(19.5, 0.8); return shot(t, 18.35, 20.75, [[0.66, c[1] + 0.02, c[2] + 0.36], [0.0, c[1] + 0.004, c[2] - 0.10], 21], [[0.60, c[1] + 0.01, c[2] + 0.36], [0.0, c[1] - 0.004, c[2] - 0.08], 20]); }],
        // It lets fly.
        [HIT - 0.06, (t) => { const c = n(20.9, 0.5); return shot(t, 20.75, HIT, [[2.05, c[1] + 0.06, c[2] + 0.33], [0, c[1] - 0.055, c[2] + 0.255], 34], [[1.95, c[1] + 0.06, c[2] + 0.36], [0, c[1] - 0.045, c[2] + 0.285], 34]); }],
        // The fly.
        [HIT + 0.84, (t) => shot(t, HIT - 0.06, HIT + 0.84, [[0.62, SEAT[1] + 0.09, SEAT[2] - 0.46], [0, SEAT[1] + 0.012, SEAT[2] - 0.045], 24, SEAT], [[0.66, SEAT[1] + 0.09, SEAT[2] - 0.54], [0, SEAT[1] + 0.006, SEAT[2] - 0.14], 25, V.add(SEAT, [0, 0, -0.05])])],
        // Home, and its mouth shut on it; it eats.
        [28.25, (t) => { const c = n(clamp(t, 23, 26), 1.2); return shot(t, HIT + 0.84, 28.25, [[0.92, c[1] + 0.03, c[2] + 0.50], [0, c[1] - 0.015, c[2] - 0.075], 25], [[0.74, c[1] + 0.02, c[2] + 0.40], [0, c[1] - 0.010, c[2] - 0.115], 23]); }],
        // Its colours come up.
        [32.55, (t) => { const c = h(30.5, 1.2); return shot(t, 28.25, 32.55, [[1.75, c[1] + 0.10, c[2] + 0.62], [0, c[1] + 0.015, c[2] + 0.13], 26], [[2.70, c[1] + 0.18, c[2] + 0.66], [0, c[1] - 0.050, c[2] - 0.17], 30]); }],
        // And the next one.
        [99, (t) => { const c = n(35, 1.2); return shot(t, 32.55, LONG, [[0.50, c[1] + 0.07, c[2] + 0.80], [0.02, c[1] - 0.005, c[2] - 0.10], 25], [[0.36, c[1] + 0.055, c[2] + 0.66], [0.015, c[1] + 0.012, c[2] - 0.075], 22]); }],
    ];
    const film = []; for (let f = 0; f < LONG * 60; f++) film.push([f / 60, 'film']);
    const m = new Float32Array(M);
    return { time: LONG, film, act, it, count: it.count, nodes: it.nodes, middle: (t) => V.add(soft(act.heart, t, 0.6), [0, -0.05, -0.05]), wide: 1.9,
        eye(t) { const [from, to, fov, sharp] = SHOTS.find(([until]) => t < until)[1](t), way = V.unit(V.sub(to, from)), c = sharp ?? V.add(at3(act.nose, t), [0.03, 0, -0.14]); return [from, to, fov, V.dot(V.sub(c, from), way), 0.55]; },
        destroy() { it.destroy(); here.destroy(); },
        draw(t) {
            const f = clamp(t * RATE, 0, act.count - 1.001), k = Math.floor(f), u = f - k, A = act.all; for (let i = 0; i < M; i++) m[i] = A[M * k + i] * (1 - u) + A[M * (k + 1) + i] * u;
            it.pose(m); it.show(shown(t));
            // Its tongue: from its throat to the fly, straight as it goes, slack as it comes home.
            const o = out(t), root = at3(act.mouth, t), lips = at3(act.lip, t); /* (its end lies on its lower jaw) */ let tip = null;
            if (o === null) it.tongue(null); else { const goal = V.add(SEAT, [0, 0.016, -0.012]); tip = V.mix(lips, goal, o); const long = V.len(V.sub(tip, root)), club = Math.min(0.5, 0.060 / long), home = smooth(TIMES.OFF - 0.05, TIMES.OFF + 0.30, t), sag = home * 0.13 * Math.sin(Math.PI * clamp(o)) * (1 - 0.3 * o);
                it.tongue((q) => { const p = V.mix(root, tip, q); p[1] -= sag * Math.sin(Math.PI * q) * q; p[0] += 0.25 * sag * Math.sin(2 * Math.PI * q) * q; return p; }, (q) => { const c = clamp((q - 1 + club) / club), bulb = 0.0135 * Math.sqrt(Math.max(0, 1 - (2 * clamp(c, 0.18, 1) - 1) ** 2 * (c > 0.5 ? 1 : 0.55))); return Math.max(0.0045 + 0.0030 * (1 - o), c > 0.02 ? bulb * smooth(0, 0.25, c) : 0) * (q > 0.999 ? 0.2 : 1); }); }
            here.fly(fly(t, t > IN ? at3(act.perch, t) : tip ?? lips), t);
        } };
}
