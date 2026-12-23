// Dragonflies meeting over still water: their wings as any dragonfly's; and a ring on the water wherever one touches it.
import { MIRRORS } from "../../motion/mirror.js";
import { dripped } from "../../sound/touched.js";
export const SOUNDS = {
    dragonfly_meets: (time, { marks, goes, sound, name }) => (marks ? [...goes.humming(name, sound.hum, marks, time), /* (as a drop of 2 mm would, from a few cm) */ ...MIRRORS[name].rings.flatMap(([x, , t, big], i) => dripped({ t, at: [x, 0, 0], r: 0.002 * big, from: 0.05, on: 'water' }, 2 + i))] : []),
};
