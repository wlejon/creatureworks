// What comes out of the keen itself: its breath, and its voice. All else is read off its motion and its scene (motion.js): horn on ice, and the sail (sound/touched.js); the wind, the lake that cracks and gives back what is sung to it (sound/scape.js).
import { ACTS } from "./motion.js";
/** Its breath: out, through two slits. */
const puff = ({ air }, at, gain, long = 0.62) => ({ at, graph: air({ long, f: [[0, 950], [0.12, 1500], [long, 620]], a: [[0, 0], [0.05, 1], [0.35 * long, 0.55], [long, 0]], q: 0.9 }), gain, seed: 2 + Math.round(at) % 7 });
/** Its voice: a held note that is pushed up over its break and let fall, hollow, with a second note that beats in it. */
const keen = ({ throat, pipe }, at, long, f, gain, far = 0, pan = 0) => { const F = [[0, 0.72 * f], [0.10 * long, 0.98 * f], [0.34 * long, f], [0.44 * long, 1.34 * f], [0.72 * long, 1.31 * f], [0.88 * long, 1.08 * f], [long, 0.80 * f]], A = [[0, 0], [0.08 * long, 0.7], [0.4 * long, 1], [0.75 * long, 0.8], [long, 0]], more = { pan, far }; return [
    { at, graph: throat({ long, f: F, a: A, vowel: 'u', tract: 0.95, breath: 0.45 }), gain, seed: 11, ...more }, { at: at + 0.03, graph: pipe({ long: long - 0.03, f: F.map(([t, v]) => [t * (long - 0.03) / long, 2.006 * v]), a: A.map(([t, v]) => [t * (long - 0.03) / long, v * v]), second: 0.06, air: 0.05 }), gain: 0.16 * gain, seed: 13, ...more }]; };

export const VOICES = {
    keen_sails: (time, kit) => ACTS.keen_sails.breaths.map((t) => puff(kit, t, 0.17)),
    // It sings twice; and then somebody else is heard, from far down the lake.
    keen_rings: (time, kit) => { const S = ACTS.keen_rings, [[a, la], [b, lb]] = S.notes; return [...keen(kit, a, la, 470, 0.42), ...keen(kit, b, lb, 545, 0.52), ...keen(kit, 27.55, 2.2, 610, 0.13, 0.6, -0.75), ...S.breaths.map((t) => puff(kit, t, 0.18))]; },
};
