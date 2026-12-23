// A drop: its voice is what bubbles in it whenever it becomes something else, and a note as it leaps and lands. That it comes down is heard as so much water would be, on what lies there.
import { OOZES } from "../../acts/oozes.js";
import { SPACE } from "../../motion/ooze.js";
import { struckBy } from "../../sound/handled.js";
import { OF, dripped } from "../../sound/touched.js";
import { some } from "../../sound/kit.js";
/** It is 620 grains that lie so far apart, as heavy as water; half of it comes down at once, a third of a metre across, and it gives over a twentieth of a second. */
const HEAVY = 1000 * 620 * SPACE ** 3 * 0.74, down = (at, speed, ground, seed) => [struckBy(OF[ground] ?? 'dirt', { mass: 0.5 * HEAVY, speed, soft: 0.05, wide: 0.35 }, { at, seed, of: 'it comes down' }),
    // (And as any drop does that lands on what is no water, it breaks.)
    ...dripped({ t: at, at: [0, 0, 0], r: Math.cbrt(0.5 * HEAVY / 4190), from: speed ** 2 / 19.62, on: ground }, seed)];
export const SOUNDS = Object.fromEntries(Object.entries(OOZES).map(([name, S]) => [name, (time, { bloop, ground }) => [
    ...(S.start?.up ? down(Math.sqrt(2 * S.start.up / 9.81), Math.sqrt(2 * 9.81 * S.start.up), ground, 1) : []),
    ...S.wishes.filter((w) => w.t > 0 && w.t < time - 1).flatMap((w, i) => Array.from({ length: 7 }, (_, j) => { const u = some(j, 0.414), f = 190 + 420 * some(i + 3 * j); return { at: w.t + 0.1 + 0.95 * u * (w.over ?? 1), graph: bloop(0.16 + 0.12 * some(j), f, f * (w.form === 'pool' ? 0.55 : 1.9)), gain: 0.16, pan: 0.5 * (some(j + i) - 0.5), seed: 1 + j }; })),
    ...(S.hops ?? []).flatMap((h, i) => [{ at: h.t, graph: bloop(0.2, 170, 430 + 260 * h.up), gain: 0.3, seed: 3 + i }, { at: h.t + h.air + 0.16, graph: bloop(0.28, 330, 120), gain: 0.36, seed: 5 + i }, ...down(h.t + h.air + 0.16, Math.sqrt(2 * 9.81 * h.up), ground, 7 + i)]),
]]));
