// Brim's act, whole: two of them come over the stone to where it drips; the small one is out of light and lies down. The great one waits for the drop, and gets it on its brow; and tries again.
//   stage(scene, opts) -> { time, film: [[act's time, camera]...], draw(t), eye(t, camera) -> [from, to, fov, how far off it is sharp, how deep, how soft the rest], count }
import { V, clamp, smooth } from '../../bodies/vec.js';
import { kept } from '../../bodies/kept.js';
import { GROUND } from './ground.js';
import { brim } from './look.js';
import { FROM, HIT1, HIT2, LONG, RATE, WHEN, bake, day, front, glow, opened } from './motion.js';
import { place } from './place.js';
export const TITLE = 'The second drop';

export function stage(scene, opts = {}) {
    const ev = opts.ev ?? 13, white = 1.25 * 2 ** ev, act = kept('brim_act', FROM, bake), great = brim(scene, { act, who: 'great', white }), small = brim(scene, { act, who: 'small', white }), here = place(scene, { white, act }), N = 16 * act.bones, m = new Float32Array(N), all = (n, v) => { great.tell(n, v); small.tell(n, v); here.tell(n, v); };
    scene.setExposure({ mode: 'fixed', ev }); scene.setMSAA(8); all('white', white); all('day', 1);
    const soft = (A, t, w = 0) => { let s = [0, 0, 0], sum = 0; for (let k = -6; k <= 6; k++) { const f = clamp((t + k * w / 6) * RATE, 0, act.count - 1.001), i = Math.floor(f), u = f - i, g = Math.exp(-k * k / 12); for (let e = 0; e < 3; e++) s[e] += g * (A[3 * i + e] * (1 - u) + A[3 * i + 3 + e] * u); sum += g; } return V.mul(s, 1 / sum); };
    const G = (t, w) => soft(act.eyes.great, t, w), L = (t, w) => soft(act.eyes.small, t, w), body = (t, w) => soft(act.mids.great, t, w), drop = (t) => { const o = 8 * clamp(Math.round(t * RATE), 0, act.count - 1); return [...act.drop.subarray(o, o + 3)]; };
    const SHOTS = [
        // A round of daylight in the dark, and two that come to it.
        [5.0, (t) => { const u = smooth(-1, 5.4, t), c = body(t, 1.2); return [[0.30 - 0.09 * u, 0.135, 0.60 - 0.14 * u], [0.5 * c[0] - 0.03, 0.100 - 0.030 * u, 0.02], 40 - 4 * u, V.add(G(t, 0.6), [0, 0, 0])]; }],
        // The small one lies down; it is touched, and hardly looks.
        [8.25, (t) => { const u = smooth(4.8, 8.4, t), l = L(t, 0.8), g = G(t, 0.8); return [[0.165 - 0.02 * u, 0.055 + 0.01 * u, 0.285 - 0.02 * u], V.add(V.mix(l, g, 0.45), [0.0, -0.004, 0]), 28, V.mix(l, g, 0.3)]; }],
        // From over where it hangs: the drop, that fills; and under it, small, the two that look up at it.
        [HIT1 - 0.15, (t) => { const u = smooth(8.2, 11.2, t), g = G(t, 0.7); return [[0.092 - 0.012 * u, 0.600 - 0.012 * u, 0.120 - 0.014 * u], V.mix([-0.030, 0.36, 0.010], [-0.018, 0.385, 0.004], u), 52, V.mix(g, [0, 0.49, 0], smooth(10.1, 10.8, t) - 0.8 * smooth(WHEN.falls, WHEN.falls + 0.2, t)), 1.6]; }],
        // Its face. It lands.
        [15.2, (t) => { const g = G(t, t < HIT1 + 0.2 ? 0.2 : 0.7), h = soft(act.lips.great, t, 0.8), u = smooth(WHEN.falls - 0.6, 15.2, t); return [[0.175, 0.140 - 0.062 * smooth(HIT1, HIT1 + 1.5, t), 0.215], V.add(V.mix(g, h, 0.40), [0, 0.040 * smooth(HIT1 + 0.5, HIT1 - 0.1, t), 0]), 24 + 12 * smooth(HIT1 + 0.7, HIT1 - 0.1, t), g]; }],
        // It stands up, and opens.
        [WHEN.falls2 - 0.35, (t) => { const u = smooth(15.2, 21.2, t); return [[0.27 - 0.03 * u, 0.060 + 0.165 * u, 0.37 - 0.10 * u], [-0.040 + 0.02 * u, 0.060 + 0.030 * smooth(15.8, 17.6, t) + 0.050 * u, 0], 29 + 9 * smooth(15.8, 17.8, t) - 2 * u, G(t, 1)]; }],
        // From over it, down into the flower.
        [23.85, (t) => { const g = G(t, 0.5), u = smooth(21, 23.4, t); const w = smooth(HIT2 + 0.40, HIT2 - 0.15, t); return [V.add(g, [0.130 - 0.015 * u, 0.095 - 0.012 * u, 0.120 - 0.01 * u]), V.add(g, [0.016 - 0.010 * w, -0.020 + 0.026 * w, 0.006]), 36 - 3 * u + 19 * w, V.mix(drop(clamp(t, HIT2, WHEN.sips)), g, 0.4)]; }],
        // Shut; and the light goes down it.
        [27.4, (t) => { const c = body(t, 1), u = smooth(23.3, 27.4, t); return [[0.13 + 0.06 * u, 0.135, 0.31 + 0.07 * u], [-0.045 - 0.030 * u, 0.120 - 0.045 * u, 0.005], 28 + 7 * u, V.mix(G(t, 1), c, 0.3 + 0.4 * u)]; }],
        // It gives it.
        [32.9, (t) => { const l = L(t, 0.9), g = G(t, 0.9), u = smooth(27.4, 30.2, t), v = smooth(31.0, 32.9, t); return [[0.150 - 0.075 * u, 0.080 - 0.032 * u + 0.025 * v, 0.320 - 0.010 * u], [-0.050 - 0.042 * u + 0.020 * v, 0.064 - 0.010 * u + 0.018 * v, 0.030], 36 - 4 * u + 4 * v, V.mix(l, g, 0.4)]; }],
        // Two lights in the dark.
        [99, (t) => { const u = smooth(32.5, LONG + 0.6, t); return [[0.19 + 0.03 * u, 0.080 + 0.012 * u, 0.32 + 0.05 * u], [-0.056 + 0.006 * u, 0.066 + 0.012 * u, 0.02], 33 + 2 * u, G(t, 1)]; }],
    ];
    const NEAR = { face: (t) => { const g = G(t, 0.2); return [V.add(g, [0.13, 0.01, 0.14]), V.add(g, [0, -0.010, 0]), 24, g]; }, small: (t) => { const g = L(t, 0.2); return [V.add(g, [0.10, 0.03, 0.11]), g, 24, g]; }, body: (t) => { const c = body(t, 0.4); return [V.add(c, [0.16, 0.13, 0.27]), V.add(c, [0, 0.02, 0]), 34, c]; }, wide: (t) => [[0.55, 0.32, 1.05], [0, 0.17, 0], 40, body(t)], far: (t) => { const c = body(t, 0.4); return [V.add(c, [0.45, 0.22, -0.30]), V.add(c, [0, 0.05, 0]), 34, c]; } };
    const film = []; for (let f = 0; f < LONG * 60; f++) film.push([f / 60, 'film']);
    const spot = (A, k, b, p) => { const o = 16 * (act.bones * k + b); return [0, 1, 2].map((e) => A[o + e] * p[0] + A[o + 4 + e] * p[1] + A[o + 8 + e] * p[2] + A[o + 12 + e]); };
    return { time: LONG, film, act, it: great, nodes: { ...great.nodes, ...Object.fromEntries(Object.entries(small.nodes).map(([k, n]) => [`small ${k}`, n])) }, count: great.count + small.count, middle: (t) => V.add(body(t), [0, 0.03, 0]), wide: 0.30,
        eye(t, camera = 'film') { const [from, to, fov, at, soft2 = 4] = NEAR[camera] ? NEAR[camera](t) : SHOTS.find(([until]) => t < until)[1](t); from[1] = Math.max(from[1], GROUND(from[0], from[2]) + 0.012, -0.008); return [from, to, fov, Math.max(0.05, V.dot(V.sub(at, from), V.unit(V.sub(to, from)))), 0.42, NEAR[camera] ? 0 : soft2]; },
        destroy() { great.destroy(); small.destroy(); here.destroy(); },
        draw(t) {
            // (And at the last it goes dark.)
            scene.setExposure({ mode: 'fixed', ev: ev + 7 * smooth(LONG - 0.75, LONG - 0.03, t) ** 1.6 });
            const f = clamp(t * RATE, 0, act.count - 1.001), k = Math.floor(f), u = f - k, near = Math.round(f), g = 8 * near, bead = [...act.drop.subarray(g, g + 3)], gift = [...act.gift.subarray(g, g + 3)], has = act.gift[g + 6] / 0.0034;
            const held = t > HIT2 && t < WHEN.drinks + 0.4 ? 0.45 + 1.0 * smooth(WHEN.shuts, WHEN.drinks - 0.2, t) : 0, dies = t > WHEN.drinks ? 1 - smooth(WHEN.drinks - 0.1, WHEN.drinks + 0.4, t) : 1;
            for (const [it, A, who] of [[great, act.all, 'great'], [small, act.small, 'small']]) { for (let i = 0; i < N; i++) m[i] = A[N * k + i] * (1 - u) + A[N * (k + 1) + i] * u; it.pose(m); it.collar(f, opened(who, t)); it.tell('front', front[who](t)); it.tell('glow', glow[who](t)); it.tell('bead', has > 0.05 ? [...gift, 0.85 * has] : who === 'great' && held ? [...bead, held * dies] : [0, 9, 0, 0]); }
            great.tell('much', 0.9 * smooth(WHEN.drinks - 0.2, WHEN.drinks + 0.3, t) * smooth(25.7, 24.9, t)); all('time', t); all('day', day(t)); here.tell('bead', has > 0.05 ? [...gift, 0.5 * has] : [0, 9, 0, 0]); here.tell('glow', glow.great(t));
            const w0 = spot(act.all, k, 6, [0, 0.050, -0.05]), w1 = spot(act.small, k, 6, [0, 0.050, -0.05]); all('one', [...w0, 1.15 * Math.max(0, glow.great(t) * smooth(0.06, -0.09, front.great(t)))]); all('two', [...w1, 0.50 * Math.max(0, glow.small(t) * smooth(0.06, -0.09, front.small(t)))]); here.drop.setShaderUniform('open', smooth(HIT2 - 0.01, HIT2 + 0.05, t) * smooth(WHEN.drinks + 0.3, WHEN.drinks + 0.2, t)); here.at(t, near, Math.max(0, glow.great(t) * smooth(0.06, -0.09, front.great(t))), Math.max(0, glow.small(t) * smooth(0.06, -0.09, front.small(t))), w0, w1);
        } };
}
