// Beck's act, whole: it wades in over a flooded flat after sundown; stands and listens; bows, and steps aside and back; goes round and round; leaps twice; opens all it has, on one leg, its lamps
// lit; and turns to the dark, where far over the water another's lamps go up.
//   stage(scene, opts) -> { time, film: [[act's time, camera]...], draw(t), eye(t, camera) -> [from, to, fov, how near it is sharp, how deep, how soft the rest], count }
import { V, clamp, smooth } from '../../bodies/vec.js';
import { kept } from '../../bodies/kept.js';
import { beck } from './look.js';
import { FROM, LONG, RATE, STIRRED, bake, blink, fluff, glow } from './motion.js';
import { FAR, place } from './place.js';
export const TITLE = 'Call over the water';
/** How much darker it has got (stops): the day goes while it dances. */
const night = (t) => 1.15 * smooth(12, 30, t);

export function stage(scene, opts = {}) {
    const ev = opts.ev ?? 13, white = 1.25 * 2 ** ev, act = kept('beck_act', FROM, bake), it = beck(scene, { veils: act.veils }), here = place(scene, { white, act, stirred: STIRRED, rate: RATE }), N = 16 * act.bones, m = new Float32Array(N), all = (n, v) => { it.tell(n, v); here.tell(n, v); };
    scene.setExposure({ mode: 'fixed', ev }); scene.setMSAA(8); all('white', white);
    const at3 = (A, t) => { const f = clamp(t * RATE, 0, act.count - 1.001), k = Math.floor(f), u = f - k; return [0, 1, 2].map((e) => A[3 * k + e] * (1 - u) + A[3 * k + 3 + e] * u); }, soft = (A, t, w) => { let s = [0, 0, 0], sum = 0; for (let k = -6; k <= 6; k++) { const g = Math.exp(-k * k / 12); s = V.add(s, V.mul(at3(A, clamp(t + k * w / 6, 0, LONG)), g)); sum += g; } return V.mul(s, 1 / sum); };
    const SHOTS = [
        // From far off and low: it comes in along its own picture.
        [6.3, (t) => { const c = soft(act.chest, t, 0.8), u = smooth(0, 6.3, t); return [[1.55, 0.62, 4.9 - 0.5 * u], [0.62 * c[0] + 0.1, 0.62, c[2]], 33 - 3 * u]; }],
        [9.9, (t) => { const h = soft(act.head, t, 0.6); return [[1.25, 1.42, 1.75 - 0.03 * (t - 6.3)], [h[0] + 0.02, h[1] - 0.10, h[2]], 24]; }],
        [15.75, (t) => { const c = soft(act.chest, t, 0.8); return [[-1.15 + 0.10 * (t - 9.9), 0.72, 4.35], [0.5 * c[0], 0.86, c[2] - 0.1], 34]; }],
        // Round: from a little over it, so that the ring its train makes is seen.
        [20.4, (t) => { const u = smooth(15.75, 20.4, t); return [[2.1 - 0.9 * u, 1.90 - 0.5 * u, 4.3], [0, 0.72, 0], 40]; }],
        [23.85, (t) => { const c = soft(act.chest, t, 0.5); return [[-0.4, 0.34, 5.0], [0.5 * c[0], 0.78 + 0.5 * (c[1] - 0.95), c[2]], 37]; }],
        [27.4, (t) => { const u = smooth(23.85, 27.4, t); return [[0.55 - 0.25 * u, 0.78, 5.25 - 0.75 * u], [0.06, 1.12, 0.3], 41]; }],
        [99, (t) => { const u = smooth(27.4, 31.5, t), h = soft(act.head, t, 0.6); return [[1.95 - 0.30 * u, 1.24, 3.0 - 0.2 * u], V.mix([h[0] - 0.25, 1.08, h[2]], V.add([h[0], 1.02, h[2]], V.mul(V.unit(V.sub(FAR, [1.8, 0, 3])), 2.2)), u), 34]; }],
    ];
    const film = []; for (let f = 0; f < LONG * 60; f++) film.push([f / 60, 'film']);
    return { time: LONG, film, act, it, nodes: it.nodes, count: it.count, middle: (t) => V.mix(at3(act.chest, t), [0, 0.75, 0], 0.4), wide: 1.7,
        eye(t) { const [from, to, fov] = SHOTS.find(([until]) => t < until)[1](t), d = V.len(V.sub(V.mix(at3(act.head, t), at3(act.chest, t), 0.4), from)); return [from, to, fov, d, 2, t > 6.3 && t < 9.9 ? 2.2 : t > 27.4 ? 0.8 : 0]; },
        /** (What it is seen from has to be known to its water: draw is told by the one who aims.) */
        seen(eye) { all('cam', [...eye, 0]); here.eye(eye); },
        destroy() { it.destroy(); here.destroy(); },
        draw(t) {
            const f = clamp(t * RATE, 0, act.count - 1.001), k = Math.floor(f), u = f - k, A = act.all; for (let i = 0; i < N; i++) m[i] = A[N * k + i] * (1 - u) + A[N * (k + 1) + i] * u;
            it.pose(m, { blink: blink(t), fluff: fluff(t) }); it.veil(f); all('time', t); const g = glow(t) * 2 ** night(t); it.tell('glow', g); here.tell('glow', g); scene.setExposure({ mode: 'fixed', ev: ev + night(t) }); const last = STIRRED.filter((s) => s[2] <= t).slice(-8); for (let i = 0; i < 8; i++) here.tell(`r${i}`, last[i] ?? [0, 0, 1e6, 0]); here.at(t, glow(t));
        } };
}
