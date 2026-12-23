// What the thorny devil does among its ants. It is one alive in a world (lib/creature.js): it is told where to go and what to do as the time comes (PART), and does
// the rest itself. show.js plays that live; bake() plays it the same way and writes down where its bones went, for whoever judges it.
//   const play = playing(it);  play.begin();  each frame: play.step(dt);  play.now
import { V } from '../../bodies/vec.js';
import { wearing } from '../../lib/creature.js';
import { HOME } from '../../tools/home.js';
import { NAMES } from './body.js';
import { groundOf, high } from './place.js';
export const LONG = 23, RATE = 60;
/** It is alive, so its act can only be worked out where there is a scene (judge/keepact.js), and is read from where it is kept by all who have none. */
export const ALIVE = true;
export const FROM = ['creatures/moloch/motion.js', 'creatures/moloch/place.js', 'creatures/moloch/body.js', 'creatures/moloch/creature.jsonc', 'lib/creature.js', 'lib/crawl.js', 'lib/rig.js'];
/** How high the ground is that it stands on: judge/borne.js. */
export const GROUND = high;
/** What it is of, for what is heard of it (sound/touched.js): sand (of which there is no recording struck or scraped: dry earth is the nearest there is); and its thorns, as long as they are on it as it is here, a metre from end to end. */
export const MADE = () => 'dirt', WEARS = { of: 'thorns', size: 0.05 };

export const START = [0.55, -1.95], AT = [0.02, -0.195], AWAY = [-2.1, 2.3];
/** What it is told, and when. */
const PART = [
    [0, (it) => it.goTo(...AT)], [6.6, (it) => it.stop().pose('graze', 1)], [11.15, (it) => it.pose('graze', 0).pose('alert', 1)], [11.75, (it) => it.pose('alert', 0).pose('bow', 1)],
    [15.7, (it) => it.pose('bow', 0).pose('alert', 0.7).look(0.55, 0.12)], [16.9, (it) => it.look(-0.75, 0.05)], [18.0, (it) => it.look(0, 0).pose('alert', 0)], [18.4, (it) => it.goTo(...AWAY, 0.5)],
];

/** It, played through its part. each(now, dt): what else is done at every step of it. */
export function playing(it, each = () => {}) {
    let now = 0, told = 0;
    const step = (dt, tell = true) => { now += dt; if (tell) while (told < PART.length && PART[told][0] <= now) PART[told++][1](it); it.advance(dt); each(now, dt); };
    // (It has been walking for a while when it is first seen.)
    const begin = () => { for (const p of it.describe().poses) it.pose(p, 0); it.look(0, 0); it.place(...START, Math.atan2(AT[0] - START[0], AT[1] - START[1])); it.time = 0; now = -1.4; told = 0; it.goTo(...AT); for (let k = 0; k < 84; k++) step(1 / 60); now = 0; };
    return { begin, step, get now() { return now; }, set now(t) { now = t; } };
}

/** It worn in a scene, as the show and the judges have it. */
export const alive = (scene, more) => wearing(scene, 'moloch', { worn: `${HOME}/viewer/worn`, audio: false, ground: groundOf(), underfoot: 'ash' /* (soft sand) */, ...more });

export function bake() {
    const scene = document.querySelector('canvas')?.getContext('scene'); if (!scene) throw new Error('the thorny devil is alive: its act is worked out only where there is a scene (tools/staged.sh moloch keep)');
    const it = alive(scene), play = playing(it), B = NAMES.length, N = LONG * RATE + 1, all = new Float32Array(16 * B * N), names = it.looks[0].drawn.names, of = NAMES.map((n) => names.indexOf(n)); play.begin();
    for (let f = 0; f < N; f++) { if (f) play.step(1 / RATE); for (const [b, i] of of.entries()) all.set(it.rig.boneWorld(i).slice(0, 16), 16 * (f * B + b)); }
    let gap = 0; for (let f = 0; f + 1 < N; f++) gap = Math.max(gap, V.len([0, 1, 2].map((e) => all[16 * (f + 1) * B + 12 + e] - all[16 * f * B + 12 + e]))); it.destroy();
    return { count: N, bones: B, all, judge: { fastest: gap * RATE } };
}
