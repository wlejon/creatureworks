// The owl's act, whole: seen from behind in falling snow, it turns its head right round to look; shakes the snow off; weaves its head to place a sound under the snow;
// drops from its bough, comes gliding straight at whoever watches, goes in feet first, and looks up from it.
//   stage(scene, opts) -> { time, film: [[act's time, camera]...], draw(t), eye(t, camera) -> [from, to, fov, how near it is sharp, how deep, how soft the rest], count }
import { V, clamp, keys, smooth } from '../../bodies/vec.js';
import { kept } from '../../bodies/kept.js';
import { owl } from './look.js';
import { CATCH, FROM, LONG, RATE, SHAKE, SNAG, bake, blink, pupil } from './motion.js';
import { glade } from './place.js';
export const TITLE = 'A vole under the snow';

export function stage(scene, opts = {}) {
    const made = [], keep = (f) => (o) => { const n = scene[f](o); made.push(n); return n; }, all = Object.fromEntries(['createLight', 'createMesh', 'createSkinnedMesh', 'createInstancedMesh'].map((f) => [f, keep(f)])); for (const f of ['setAtmosphere', 'setBloom', 'setFog']) all[f] = (o) => scene[f](o);
    const act = kept('owl_act', FROM, bake), here = glade(all, act), it = owl(all, opts), M = 16 * act.bones, m = new Float32Array(M);
    scene.setExposure({ mode: 'fixed', ev: opts.ev ?? 13.5 }); scene.setMSAA(8);
    const spot = (A, t, soft = 0) => { let s = [0, 0, 0], w = 0; for (let k = -6; k <= 6; k++) { const f = clamp(Math.round((t + k * soft / 6) * RATE), 0, act.count - 1), g = Math.exp(-k * k / 12); for (let a = 0; a < 3; a++) s[a] += g * A[3 * f + a]; w += g; } return V.mul(s, 1 / w); }, one = (A, t) => { const f = clamp(t * RATE, 0, act.count - 1.001), k = Math.floor(f); return A[k] * (1 - f + k) + A[k + 1] * (f - k); };
    const top = SNAG[0], ground = V.add([0, 0, CATCH], [0, 0.30, 0]);
    const SHOTS = [
        // Its back; it looks round at us.
        [4.95, (t) => [[0.20 - 0.02 * t, top + 0.42, -1.95 + 0.05 * t], [-0.02, top + 0.265, 0], 23]],
        [8.9, () => [[1.00, top + 0.33, 1.34], [0.02, top + 0.275, 0], 25]],
        [12.05, (t) => [[-0.12, top + 0.40, 1.02 - 0.03 * (t - 8.9)], [0, top + 0.425, 0.03], 17]],
        // (From ahead of it: it comes away from the trunk, not across it.)
        [13.55, (t) => { const c = spot(act.chest, Math.min(t, 13.4), 0.2); return [[1.35, top + 0.02, 2.75], [0.3 * c[0], top + 0.10 + 0.5 * (c[1] - top - 0.2), 0.10 + 0.6 * Math.max(0, c[2])], 30]; }],
        // Straight at us, drawn near while it is far.
        [15.42, (t) => { const h = spot(act.head, t, 0.10), from = [0.10, 0.50, CATCH + 0.9]; return [from, [0.4 * h[0], 0.35 * 0.5 + 0.65 * h[1], h[2]], clamp(2 * Math.atan(1.05 / V.len(V.sub(h, from))) * 180 / Math.PI, 11, 26)]; }],
        [16.9, (t) => { const h = spot(act.head, t, 0.15); return [[1.75, 0.42, CATCH + 0.75], [0, 0.30 + 0.75 * Math.max(0, h[1] - 0.45), CATCH - 0.12 + 0.6 * Math.min(0, h[2] - CATCH)], 36]; }],
        [99, (t) => { const u = smooth(17.4, 19.4, t), w = smooth(17.4, 21.8, t); /* (all of its wings, then its face) */ return [[1.45 - 0.42 * u - 0.07 * w, 0.42 - 0.06 * u, CATCH + 1.25 - 0.60 * u], [0.12 * (1 - u) - 0.01, 0.30 + 0.01 * u, CATCH - 0.03 * (1 - u)], 34 - 9 * u]; }],
    ];
    const film = []; for (let f = 0; f < LONG * 60; f++) film.push([f / 60, 'film']); for (let f = 0; f < 2.3 * 4 * 60; f++) film.push([13.75 + f / 240, 'slow']);
    // The snow that has settled on it, until it is shaken off; some settles again.
    const white = keys([0, 1], [SHAKE[0], 1], [SHAKE[0] + 0.75, 0.12], [SHAKE[1], 0.03], [touchOf(act), 0.03], [touchOf(act) + 0.2, 0.42], [LONG, 0.46]);
    const NEAR = { nape: () => [[0.10, top + 0.44, -0.75], [0, top + 0.42, 0], 22] };
    return { time: LONG, film, act, it, nodes: it.nodes, count: it.count, middle: (t) => spot(act.chest, t), wide: 1.3,
        eye(t, camera = 'film') { const [from, to, fov] = camera === 'slow' ? [[-0.42, 0.34, CATCH + 1.45], V.mix(V.add(spot(act.head, t, 0.12), [0, -0.12, 0]), ground, smooth(15.5, 16.0, t)), 30] : NEAR[camera] ? NEAR[camera](t) : SHOTS.find(([until]) => t < until)[1](t), h = spot(act.head, t), d = V.len(V.sub(V.mix(h, spot(act.chest, t), 0.15), from)); return [from, to, fov, Math.max(0.5, d - 0.05), 1.6 / Math.max(0.6, 0.7 * d), 1.5]; },
        destroy() { for (const n of made) n.destroy(); },
        draw(t) { const f = clamp(t * RATE, 0, act.count - 1.001), k = Math.floor(f), u = f - k, A = act.all; for (let i = 0; i < M; i++) m[i] = A[M * k + i] * (1 - u) + A[M * (k + 1) + i] * u; it.pose(m, { shut: [0, 1].map((e) => act.shut[2 * k + e] * (1 - u) + act.shut[2 * k + 2 + e] * u), blink: blink(t), fluff: one(act.fluff, t), wide: pupil(t) }); it.tell('snow', white(t)); here.at(t); } };
}
const touchOf = (act) => act.touch;
