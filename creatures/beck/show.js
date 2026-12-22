// Beck's act, whole: it wades in over a flooded flat after sundown; stands and listens; bows, and steps aside and back; goes round and round; leaps twice; opens all it has, on one leg, its lamps
// lit; and turns to the last of the light, where far over the water another opens its own, and lights them; and it goes a step that way.
//   stage(scene, opts) -> { time, film: [[act's time, camera]...], draw(t), eye(t, camera) -> [from, to, fov, how near it is sharp, how deep, how soft the rest], count }
import { V, clamp, smooth } from '../../bodies/vec.js';
import { kept } from '../../bodies/kept.js';
import { beck } from './look.js';
import { FROM, LONG, RATE, STIRRED, bake, blink, fluff, glow } from './motion.js';
import { FAR, place } from './place.js';
export const TITLE = 'Call over the water';
/** How much darker it has got (stops): the day goes while it dances. */
const night = (t) => 0.45 * smooth(12, 30, t);
/** When it turns to the far water; when the other is seen there, opening its own ring; and which moment of this one's own dance that one is at. */
const TURNS = 27.4, ANSWERS = 30.4, theirs = (t) => 24.05 + 0.85 * clamp(t - ANSWERS, 0, 2.7);

export function stage(scene, opts = {}) {
    const ev = opts.ev ?? 13, white = 1.25 * 2 ** ev, act = kept('beck_act', FROM, bake), it = beck(scene, { veils: act.veils }), here = place(scene, { white, stirred: STIRRED }), N = 16 * act.bones, m = new Float32Array(N), all = (n, v) => { it.tell(n, v); here.tell(n, v); };
    scene.setExposure({ mode: 'fixed', ev }); scene.setMSAA(8); all('white', white);
    const at3 = (A, t) => { const f = clamp(t * RATE, 0, act.count - 1.001), k = Math.floor(f), u = f - k; return [0, 1, 2].map((e) => A[3 * k + e] * (1 - u) + A[3 * k + 3 + e] * u); }, soft = (A, t, w) => { let s = [0, 0, 0], sum = 0; for (let k = -6; k <= 6; k++) { const g = Math.exp(-k * k / 12); s = V.add(s, V.mul(at3(A, clamp(t + k * w / 6, 0, LONG)), g)); sum += g; } return V.mul(s, 1 / sum); };
    const SHOTS = [
        // From far off and low: it comes in along its own picture.
        [6.3, (t) => { const c = soft(act.chest, t, 0.8), u = smooth(0, 6.3, t); return [[1.35, 0.55, 3.9 - 0.1 * u], [0.80 * c[0] + 0.08, 0.66, c[2]], 27 + 5 * u]; }],
        // Its face, from three quarters.
        [9.9, (t) => { const h = soft(act.head, t, 0.6); return [[1.62 - 0.02 * (t - 6.3), 1.50, 1.28], [h[0] + 0.03, h[1] - 0.07, h[2] + 0.03], 21]; }],
        [15.75, (t) => { const c = soft(act.chest, t, 0.8); return [[-1.15 + 0.10 * (t - 9.9), 0.72, 4.35], [0.5 * c[0], 0.86, c[2] - 0.1], 34]; }],
        // Round: from a little over it, so that the ring its train makes is seen.
        [20.4, (t) => { const u = smooth(15.75, 20.4, t); return [[2.1 - 0.9 * u, 1.75 - 0.4 * u, 4.7], [0, 0.86, 0], 45]; }],
        [23.85, (t) => { const c = soft(act.chest, t, 0.5); return [[-0.5, 0.36, 5.0], [0.5 * c[0], 0.90 + 0.55 * (c[1] - 0.95), c[2]], 42]; }],
        [TURNS, (t) => { const u = smooth(23.85, 27.4, t); return [[0.75 - 0.25 * u, 0.95, 5.0 - 0.75 * u], [0.04, 1.12, 0.1], 41]; }],
        [ANSWERS, (t) => { const c = soft(act.chest, t, 0.8), u = smooth(TURNS, ANSWERS, t); return [[2.15, 1.20, 2.9 - 0.2 * u], [c[0] - 0.05, 0.98, c[2]], 34]; }],
        // And from behind it, over the water to where it looks.
        [99, (t) => { const u = smooth(ANSWERS, LONG, t); return [[2.62 - 0.12 * u, 1.05, 3.75 - 0.15 * u], [-1.05, 1.02, -3.6], 32]; }],
    ];
    const FA = Math.floor(23.7 * RATE), FN = Math.ceil(2.7 * RATE), rest = at3(act.chest, 25.5), by = [FAR[0] - rest[0], 0, FAR[2] - rest[2]], other = beck(scene, { veils: act.veils.map((v) => { const w = 3 * v.R * v.K, film = v.film.slice(w * FA, w * (FA + FN)); for (let i = 0; i < film.length; i += 3) { film[i] += by[0]; film[i + 2] += by[2]; } return { ...v, film }; }) }); other.tell('white', white);
    const lay = (f, move) => { const k = Math.floor(f), u = f - k, A = act.all; for (let i = 0; i < N; i++) m[i] = A[N * k + i] * (1 - u) + A[N * (k + 1) + i] * u; if (move) for (let i = 12; i < N; i += 16) { m[i] += move[0]; m[i + 2] += move[2]; } return m; };
    const film = []; for (let f = 0; f < LONG * 60; f++) film.push([f / 60, 'film']);
    return { time: LONG, film, act, it, nodes: it.nodes, count: it.count, middle: (t) => V.mix(at3(act.chest, t), [0, 0.75, 0], 0.4), wide: 1.7,
        eye(t) { const [from, to, fov] = SHOTS.find(([until]) => t < until)[1](t), d = V.len(V.sub(V.mix(at3(act.head, t), at3(act.chest, t), 0.4), from)); return [from, to, fov, d, 2, t > 6.3 && t < 9.9 ? 2.2 : t > TURNS && t < ANSWERS ? 0.8 : 0]; },
        /** (What it is seen from has to be known to its water: draw is told by the one who aims.) */
        seen(eye) { all('cam', [...eye, 0]); other.tell('cam', [...eye, 0]); here.eye(eye); },
        destroy() { it.destroy(); other.destroy(); here.destroy(); },
        draw(t) {
            const there = t >= ANSWERS; for (const n of Object.values(other.nodes)) if (n.visible !== there) n.visible = there;
            if (there) { const g = theirs(t) * RATE; other.pose(lay(g, by), {}); other.veil(clamp(g - FA, 0, FN - 1.001)); other.tell('time', t); other.tell('glow', 2.4 * smooth(ANSWERS, ANSWERS + 0.9, t)); }
            const f = clamp(t * RATE, 0, act.count - 1.001); it.pose(lay(f), { blink: blink(t), fluff: fluff(t) }); it.veil(f); all('time', t); const g = glow(t) * 2 ** night(t); it.tell('glow', g); here.tell('glow', g); scene.setExposure({ mode: 'fixed', ev: ev + night(t) }); const last = STIRRED.filter((s) => s[2] <= t).slice(-8); for (let i = 0; i < 8; i++) here.tell(`r${i}`, last[i] ?? [0, 0, 1e6, 0]); here.at(t, glow(t));
        } };
}
