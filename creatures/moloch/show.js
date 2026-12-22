// The thorny devil among its ants, and a hawk going over: nothing of it worked out beforehand. It is one alive in a world (lib/creature.js), told
// where to go and what to do as the time comes (PART), and does the rest itself; or told by whoever looks at it (`steered`).
//   stage(scene, { steered }) -> what viewer/film.js and the viewer's `staged` and `steered` take
import { V, clamp, keys, smooth } from '../../bodies/vec.js';
import { HOME } from '../../tools/home.js';
import { wearing } from '../../lib/creature.js';
import { place } from './place.js';
export const LONG = 23;

const START = [0.55, -1.95], AT = [0.02, -0.195], AWAY = [-2.1, 2.3];
/** What it is told, and when. */
const PART = [
    [0, (it) => it.goTo(...AT)], [6.6, (it) => it.stop().pose('graze', 1)], [11.15, (it) => it.pose('graze', 0).pose('alert', 1)], [11.75, (it) => it.pose('alert', 0).pose('bow', 1)],
    [15.7, (it) => it.pose('bow', 0).pose('alert', 0.7).look(0.55, 0.12)], [16.9, (it) => it.look(-0.75, 0.05)], [18.0, (it) => it.look(0, 0).pose('alert', 0)], [18.4, (it) => it.goTo(...AWAY, 0.5)],
];
/** How warm its colours are. The hawk: when it is over what, and which way it goes. */
const WARM = keys([0, 1], [11.6, 1], [14.2, 0.12], [16.5, 0.2], [20.5, 0.9]), HAWKS = [[11.85, [0.1, -0.45], 0.9, 6.2], [14.35, [-0.25, -0.75], -2.1, 5.0]];

export function stage(scene, { steered = false } = {}) {
    const here = place(scene), it = wearing(scene, 'moloch', { worn: `${HOME}/viewer/worn`, audio: steered ? undefined : false, ground: here.ground, underfoot: 'ash' /* (soft sand) */ }), tongue = scene.createMesh({ name: 'tongue', mesh: 'sphere', radius: 1, color: [0.62, 0.20, 0.17], roughness: 0.25 }); tongue.visible = false;
    scene.setExposure({ mode: 'fixed', ev: 14.0 }); scene.setMSAA(8);
    it.on('footfall', (e) => here.printed(e, it.yaw));
    let now = 0, told = 0, taking = null, next = 0, idle = 0, seen = [0, 1, 3], middle = [0, 0.15, 0];
    /** Its mouth, in the world. */
    const mouth = () => { const h = it.rig.boneWorld('head'), r = it.rest[it.looks[0].drawn.names.indexOf('head')], p = [0 - r[0], 0.176 - r[1], 0.372 - r[2]]; return [0, 1, 2].map((e) => h[12 + e] + h[e] * p[0] + h[4 + e] * p[1] + h[8 + e] * p[2]); };
    /** While its head is down it takes the nearest ant its tongue can reach, one after another. */
    const feeding = (t) => {
        if (taking && t > taking.t + 0.16) taking = null;
        if (taking && t > taking.t + 0.07 && !taking.had) { here.eat(taking.i, t); taking.had = true; }
        if (!taking && t > next && it.rig.poseWeight('graze') > 0.85) { const m = mouth(), a = here.nearest(m, t); if (a.far < 0.115) { taking = { ...a, t }; next = t + 0.42 + 0.3 * Math.abs(Math.sin(7 * t)); } }
        tongue.visible = !!taking; if (!taking) return;
        const m = mouth(), out = Math.sin(Math.PI * clamp((t - taking.t) / 0.16)), to = V.mix(m, taking.at, out), d = V.sub(to, m), l = Math.max(1e-4, V.len(d)), mid = V.mix(m, to, 0.5), yaw = Math.atan2(d[0], d[2]), nod = -Math.asin(clamp(d[1] / l, -1, 1)), [a, b, c, e] = [Math.sin(nod / 2), Math.cos(nod / 2), Math.sin(yaw / 2), Math.cos(yaw / 2)];
        tongue.setPosition(...mid); tongue.setRotation(a * e, b * c, -a * c, b * e); tongue.setScale(0.0052, 0.0034, l / 2 + 0.004);
    };
    const step = (dt) => { now += dt; if (!steered) while (told < PART.length && PART[told][0] <= now) PART[told++][1](it); it.advance(dt); feeding(now); const m = [it.x, it.y + 0.15, it.z], k = 1 - Math.exp(-5 * dt); middle = V.mix(middle, m, k); };
    const begin = () => { here.clean(); for (const p of it.describe().poses) it.pose(p, 0); it.look(0, 0); it.place(...START, Math.atan2(AT[0] - START[0], AT[1] - START[1])); it.time = 0; now = -1.4; told = 0; taking = null; next = 0; it.goTo(...AT); middle = [START[0], 0.15, START[1]]; for (let k = 0; k < 84; k++) step(1 / 60); now = 0; };
    begin(); if (steered) { it.stop(); it.place(0, -0.6, 0.6); middle = [0, 0.15, -0.6]; }
    const p = () => [it.x, it.y, it.z], SHOTS = [
        [3.5, () => [[0.92, 0.17, 0.10], [middle[0] - 0.02, 0.13, middle[2] + 0.18], 27, 'head']],
        [6.7, () => [[2.05, 0.42, middle[2] + 0.30], [middle[0], 0.13, middle[2] + 0.06], 27, 'chest']],
        [11.1, (t) => [[0.66 - 0.015 * (t - 6.7), 0.135, 0.50], [-0.02, 0.085, 0.075], 26, 'head']],
        [15.6, (t) => [[1.75 - 0.05 * (t - 11), 1.02, 1.62], [0.02, 0.06, -0.36], 29, 'chest']],
        [18.7, () => [[0.50, 0.19, 0.78], [0.01, 0.165, -0.24], 25, 'head']],
        [99, (t) => [[1.45, 0.40, 0.75 + 0.06 * (t - 18.7)], [middle[0], 0.12, middle[2]], 28, 'chest']],
    ];
    return {
        time: LONG, film: Array.from({ length: LONG * 60 }, (_, f) => [f / 60, 'film']), it, count: it.looks[0].drawn.count, nodes: { creature: it.looks[0].drawn.nodes[1] }, middle: () => middle, wide: 1.15,
        eye(t) { const [from, to, fov, on] = SHOTS.find(([until]) => t < until)[1](t), b = it.rig.boneWorld(on); return [from, to, fov, V.len(V.sub([b[12], b[13], b[14]], from)), 0.5]; },
        seen(eye) { seen = eye; it.draw(eye); },
        draw(t) {
            if (steered) { const dt = Math.min(0.1, Math.max(0, t - now)); if (t < now) now = t; else if (dt > 0) step(dt); idle += dt; if (idle > 9 && !it.to) { idle = 0; const all = ['sway', 'graze', 'alert'], q = all[Math.floor(3 * Math.abs(Math.sin(57 * t)))]; for (const e of all) it.pose(e, e === q ? 1 : 0); it.look(0.7 * Math.sin(31 * t), 0.1); } now = t; }
            else { if (t < now - 1e-6 || t > now + 0.4) { if (t < now) begin(); while (now < t - 1 / 60) step(1 / 60); } if (t > now) step(t - now); it.looks[0].drawn.warm(WARM(t)); it.looks[0].drawn.shut(0); }
            here.draw(now); let hawk = null; if (!steered) for (const [at, over, yaw, pace] of HAWKS) if (Math.abs(t - at) < 1.6) hawk = [V.add([over[0], 0, over[1]], V.mul([Math.sin(yaw), 0, Math.cos(yaw)], pace * (t - at))), yaw]; if (hawk) here.hawk([hawk[0][0], hawk[0][2]], hawk[1]); else here.hawk(null);
            it.draw(seen);
        },
        /** For what judges it: whether its tongue is out; where its mouth is, and how far from it the nearest ant. */
        tongue: () => !!taking, reach: () => [mouth(), here.nearest(mouth(), now).far],
        /** (Steered:) go there; `fast`: hurrying. do: take that pose, or leave it. */
        send(x, z, fast) { idle = 0; const l = Math.max(1, Math.hypot(x, z) / 6); for (const q of it.describe().poses) it.pose(q, 0); it.look(0, 0).goTo(x / l, z / l, it.kind.speeds[fast ? 'trot' : 'walk']); }, high: here.high,
        poses: it.describe().poses, does(pose) { idle = 0; it.stop(); const on = it.rig.poseWeight(pose) < 0.5; for (const q of it.describe().poses) it.pose(q, on && q === pose ? 1 : 0); return on; },
        destroy() { it.destroy(); tongue.destroy(); here.destroy(); },
    };
}
