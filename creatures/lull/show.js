// Lull's act, whole: it comes out of the mist over a lake, drinks a star's light out of the water, is lit by it from its nose to its veils' ends,
// and goes up to where the star was, and is it.
//   stage(scene, opts) -> { time, film: [[act's time, camera]...], draw(t), eye(t, camera) -> [from, to, fov, how near it is sharp, how deep], count }
import { V, clamp, keys, smooth } from '../../bodies/vec.js';
import { kept } from '../../bodies/kept.js';
import { lull } from './look.js';
import { DRINK, FROM, GULPS, LONG, RATE, RINGS, SEEN, STAR, bake, flare } from './motion.js';
import { place } from './place.js';
export const TITLE = 'Drink a star';

export function stage(scene, opts = {}) {
    const ev = opts.ev ?? 13, white = 1.25 * 2 ** ev, act = kept('lull_act', FROM, bake), it = lull(scene, { ...opts, veils: act.veils }), here = place(scene, { white, star: STAR, rings: RINGS }), M = 16 * act.bones, m = new Float32Array(M), all = (n, v) => { it.tell(n, v); here.tell(n, v); };
    scene.setExposure({ mode: 'fixed', ev }); scene.setMSAA(8); all('white', white); it.tell('r0', RINGS[0]); it.tell('r1', RINGS[1]); it.tell('r2', RINGS[2]);
    const at3 = (A, t) => { const f = clamp(t * RATE, 0, act.count - 1.001), k = Math.floor(f), u = f - k; return [0, 1, 2].map((e) => A[3 * k + e] * (1 - u) + A[3 * k + 3 + e] * u); }, soft = (A, t, w) => { let s = [0, 0, 0], sum = 0; for (let k = -6; k <= 6; k++) { const g = Math.exp(-k * k / 12); s = V.add(s, V.mul(at3(A, clamp(t + k * w / 6, 0, LONG)), g)); sum += g; } return V.mul(s, 1 / sum); };
    // The star in the water goes as it is drunk, and then the one over it; it is back once Lull is there.
    const glass = keys([0, 1], [GULPS[0] - 0.1, 1], [GULPS[0] + 0.25, 0.62], [GULPS[1], 0.58], [GULPS[1] + 0.25, 0.26], [GULPS[2], 0.22], [GULPS[2] + 0.3, 0], [22.6, 0], [23.8, 1], [LONG, 1]), star = keys([0, 1], [GULPS[2], 1], [GULPS[2] + 1.0, 0], [20.6, 0], [22.0, 0.35], [23.4, 1.2], [24.2, 1], [LONG, 1]), full = keys([0, 0], [GULPS[2] + 0.4, 0], [GULPS[2] + 1.8, 0.95], [13.6, 1.35], [18, 1.15], [LONG, 1.4]), front = keys([0, -0.4], [GULPS[2] + 0.3, -0.1], [13.2, 3.2], [LONG, 3.4]);
    const middle = (t) => V.mix(soft(act.nose, t, 0.5), soft(act.chest, t, 0.5), 0.6), back = SEEN;
    const SHOTS = [
        // (Level, so that the star stands as far over the middle as its picture does under it.)
        [4.0, () => [back, V.add(back, [6 * STAR[0], 0, 6 * STAR[2]]), 45]],
        [7.9, (t) => { const c = soft(act.nose, t, 0.7), h = soft(act.chest, t, 0.7), k = V.mix(c, h, 0.55); return [[-1.35 - 0.12 * (t - 4.0), 0.66, 2.75], [k[0], k[1] - 0.04, k[2]], 33]; }],
        [11.7, (t) => { const u = smooth(7.9, 11.7, t); return [V.add(DRINK, V.mul(V.sub(SEEN, DRINK), 0.36 - 0.03 * u)), [DRINK[0] - 0.22, 0.10, DRINK[2]], 32]; }],
        [16.6, (t) => { const c = middle(t), h = soft(act.chest, t, 0.8), k = V.mix(c, h, 0.35), u = smooth(11.7, 16.6, t); return [[-0.55 - 0.9 * u, 0.80 + 0.15 * u, 2.45 - 0.1 * u], [k[0], k[1] - 0.10, k[2]], 38]; }],
        [99, (t) => { const c = middle(t), w = smooth(17.6, 21.5, t), z = smooth(22.4, 24.9, t), sky = V.add(back, V.mul(STAR, 9)), up = V.mix([c[0], 0.42 + 0.5 * c[1], c[2]], V.add(sky, [0, -1.3, 0]), w); return [back, V.mix(up, V.add(back, [9 * STAR[0], 0, 9 * STAR[2]]), z), 40 - 4 * w + 9 * z]; }],
    ];
    const film = []; for (let f = 0; f < LONG * 60; f++) film.push([f / 60, 'film']);
    return { time: LONG, film, act, it, nodes: it.nodes, count: it.count, middle: (t) => V.mix(at3(act.nose, t), at3(act.chest, t), 0.8), wide: 1.7,
        eye(t) { const [from, to, fov] = SHOTS.find(([until]) => t < until)[1](t), n = at3(act.nose, t), h = at3(act.chest, t), d = Math.min(12, V.len(V.sub(V.mix(n, h, 0.4), from))); return [from, to, fov, d, 2, t > 7.9 && t < 11.7 ? 2.5 : 0]; },
        /** (What it is seen from has to be known to its water: draw is told by the one who aims.) */
        seen(eye) { const c = [...eye, 0]; all('cam', c); here.at(eye); },
        destroy() { it.destroy(); here.destroy(); },
        draw(t) {
            const f = clamp(t * RATE, 0, act.count - 1.001), k = Math.floor(f), u = f - k, A = act.all; for (let i = 0; i < M; i++) m[i] = A[M * k + i] * (1 - u) + A[M * (k + 1) + i] * u;
            for (const n of Object.values(it.nodes)) n.visible = t < 21.65; // (It is the star by then, and would be a dark speck in the middle of it.)
            it.pose(m); it.veil(f); all('time', t); all('full', full(t)); all('front', front(t)); all('open', flare(t)); all('star', star(t)); all('glass', glass(t)); all('gulp', [...GULPS.map((g) => (t < g ? -9 : 1.55 * (t - g))), 0]);
            here.tell('dir', [...STAR, smooth(GULPS[0], GULPS[0] + 0.4, t) * (1 - smooth(12.5, 14.5, t))]);
        } };
}
