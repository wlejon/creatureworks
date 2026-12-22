// Scoria's morning, whole: she sleeps under ash at the edge of a crater, wakes as the sun comes out of the cloud, gets up, stretches, shakes, walks to the edge, opens her wings, calls, and goes.
//   stage(scene, opts) -> { time, film: [[act's time, camera]...], draw(t), eye(t, camera) -> [from, to, fov, how near it is sharp, how deep, how soft the rest], count }
import { V, clamp, smooth } from '../../bodies/vec.js';
import { kept } from '../../bodies/kept.js';
import { hd, EYE, NAMES, OF } from './body.js';
import { scoria } from './look.js';
import { FROM, LEAP, LONG, RATE, ash, bake, blink, glow, jaw, load, wave } from './motion.js';
import { place } from './place.js';
export const TITLE = 'Wake at the edge';

export function stage(scene, opts = {}) {
    const ev = opts.ev ?? 13, white = 1.25 * 2 ** ev, act = kept('scoria_act', FROM, bake), it = scoria(scene, opts), here = place(scene, { white, act, rate: RATE }), N = 16 * NAMES.length, m = new Float32Array(N); it.tell('white', white);
    scene.setExposure({ mode: 'fixed', ev }); scene.setMSAA(8);
    const at3 = (A, t) => { const f = clamp(t * RATE, 0, act.count - 1.001), k = Math.floor(f), u = f - k; return [0, 1, 2].map((e) => A[3 * k + e] * (1 - u) + A[3 * k + 3 + e] * u); }, soft = (A, t, w) => { let s = [0, 0, 0], sum = 0; for (let k = -6; k <= 6; k++) { const g = Math.exp(-k * k / 12); s = V.add(s, V.mul(at3(A, clamp(t + k * w / 6, 0, LONG)), g)); sum += g; } return V.mul(s, 1 / sum); };
    const spot = (t, b, p) => { const o = 16 * (act.bones * Math.round(clamp(t * RATE, 0, act.count - 1)) + OF[b]), A = act.all; return [0, 1, 2].map((e) => A[o + e] * p[0] + A[o + 4 + e] * p[1] + A[o + 8 + e] * p[2] + A[o + 12 + e]); }, right = ([x, y, z]) => [-x, y, z], eyeAt = spot(8, 'head', right(EYE.at)), eyeOut = V.unit(V.sub(spot(8, 'head', right(V.add(EYE.at, EYE.way))), eyeAt));
    const LEFT = 46.0, SHOTS = [
        // Where she is; and a heap of cinder with the sun behind it, breathing.
        [3.3, (t) => { const c = at3(act.chest, 0), u = t / 3.3; return [V.add(c, [3.0 - 0.4 * u, 1.9 - 0.1 * u, -8.6 + 0.5 * u]), V.add(c, [-0.7, 1.0, 0]), 46]; }],
        [6.6, (t) => { const c = at3(act.chest, 0), u = (t - 3.3) / 3.3; return [V.add(c, [1.5 - 0.25 * u, 1.05, -4.3 + 0.25 * u]), V.add(c, [0.55, 0.15, 0]), 36]; }],
        // (It goes along as she lifts her head, a little behind, and is gone while the eye is still the whole of the picture.)
        [10.2, (t) => { const on = V.mix(eyeAt, spot(t - 0.05, 'head', right(EYE.at)), 0.86); return [V.add(on, V.add(V.mul(eyeOut, 0.62 - 0.02 * (t - 6.6)), [0.10, 0.05, 0.22])), V.add(on, [0.02, -0.02, 0.05]), 24]; }, 'eye'],
        [19.3, (t) => { const c = soft(act.chest, t, 1.2), h = soft(act.head, t, 1.2), u = smooth(10.4, 19.3, t); return [V.add(at3(act.chest, 12), [5.2 - 0.6 * u, 0.55, 0.3 + 0.7 * u]), V.mix(c, h, 0.45), 40]; }],
        [24.1, (t) => { const c = soft(act.chest, t, 1), h = soft(act.hips, t, 1); return [V.add(at3(act.chest, 22), [3.6, -0.55, -4.5]), V.add(V.mix(c, h, 0.35), [-0.5, 0.36, -0.4]), 50]; }],
        [26.7, (t) => { const c = soft(act.chest, 25, 1), h = soft(act.head, t, 0.8); /* (from before her and to her right: her head goes first, and is seen to) */ return [V.add(c, [1.3, 0.2, 5.0]), V.add(V.mix(c, h, 0.35), [0, 0.0, -0.2]), 42]; }],
        // Along with her, low, the sun beyond.
        [32.0, (t) => { const c = soft(act.chest, t, 1.5), u = smooth(26.7, 32, t); return [V.add(c, [-4.6 + 0.6 * u, -0.55, -0.4 - 1.7 * u]), V.add(c, [0.3, 0.18, 0.35]), 44]; }],
        [34.75, (t) => { const c = soft(act.chest, t, 1), u = smooth(32, 34.75, t); return [[-4.3 - 0.7 * u, 0.80 - 0.1 * u, -7.0 - 0.4 * u], V.add(c, [0.2 * u, 0.55, 0]), 46 + 6 * u]; }],
        [37.35, (t) => { const h = soft(act.head, t, 0.7), u = smooth(34.75, 37.3, t); /* (wide enough that her fire burns out within it) */ return [[-3.9 + 0.4 * u, 1.75, 4.6], V.add(h, [0.75, -0.10, 0.75]), 50]; }],
        // She goes; and is seen going, out over the cloud.
        [40.90, (t) => { const c = soft(act.chest, t, 0.4), u = smooth(LEAP - 0.2, 40.8, t); return [[-3.6, 1.5 + 0.2 * u, -4.2], V.mix(V.add(c, [0, 0.35, 0.4]), c, u), 50 - 23 * u]; }],
        // (Along with her till it is behind her; then it is left behind, slower and slower, and she grows small before the sun.)
        [99, (t) => { const s = Math.min(t, LEFT) + (t > LEFT ? (1 - Math.exp(-0.7 * (t - LEFT))) / 0.7 : 0), c = soft(act.chest, t, 0.5), b = soft(act.chest, s, 0.5), u = smooth(40.90, 46.5, t); return [V.add(b, V.mul([-6.6 + 7.6 * u /* (from the side she was seen from as she went: she flies the same way across the cut) */, -0.3 + 0.9 * Math.sin(Math.PI * u) + 1.3 * u /* (from under her at first, and never far over her: she is great against the sky) */, -5.2 - 2.8 * u], 1.32)) /* (never from ahead of her: the red cliff would be behind her, and she is as red) */, V.add(c, [0, 0.35 + 0.05 * u, -0.5 + 1.2 * u]), 32]; }],
    ];
    let now = 0; const film = []; for (let f = 0; f < LONG * 60; f++) film.push([f / 60, 'film']);
    return { time: LONG, film, act, it, nodes: it.nodes, count: it.count, middle: (t) => V.mix(at3(act.chest, t), at3(act.hips, t), 0.45), wide: 6.2,
        eye(t) { const [, shot, near] = SHOTS.find(([until]) => t < until), [from, to, fov] = shot(t), on = near ? to : V.mix(at3(act.head, t), at3(act.chest, t), 0.5), d = V.len(V.sub(on, from)); return [from, to, fov, d, near ? 0.25 : 2, near ? 4 : t < 6.6 ? 0.6 : t > 34.75 && t < 37.35 ? 0 /* (all sharp: her fire, before the sky, is taken to be as far off as that) */ : 0.9]; },
        seen(eye) { here.eye(eye); for (const [n, b, p] of [['fore', 'chest', [0, 1.38, 0.70]], ['hind', 'pelvis', [0, 1.36, -1.10]]]) it.tell(n, [...V.sub(spot(now, b, p), eye), 0]); },
        destroy() { it.destroy(); here.destroy(); },
        draw(t) {
            now = t;
            const f = clamp(t * RATE, 0, act.count - 1.001), k = Math.floor(f), u = f - k, A = act.all; for (let i = 0; i < N; i++) m[i] = A[N * k + i] * (1 - u) + A[N * (k + 1) + i] * u;
            it.pose(m, { blink: blink(t), loads: [load(t, 0), load(t, 1)], high: t > LEAP + 0.3 }); for (const [n, v] of [['time', t], ['glow', glow(t)], ['wave', wave(t)], ['ash', ash(t)], ['air', smooth(LEAP + 0.3, LEAP + 1.7, t)]]) it.tell(n, v);
            const mouth = spot(t, 'head', hd([0, 2.60, 1.98])); here.tell('mouth', [...mouth, glow(t) * smooth(0.6, 1.05, wave(t)) * (0.25 + 0.75 * smooth(2, 25, jaw(t)))]); here.at(t);
        } };
}
