// Dragonflies meeting over still water: their wings as any dragonfly's, a little quieter; and a ring on the water wherever one touches it.
import { MIRRORS } from "../../motion/mirror.js";
export const ACTS = { dragonfly_meets: { hum: { gain: 0.018 } } };
export const SOUNDS = {
    dragonfly_meets: (time, { marks, goes, sound, name }) => (marks ? [...goes.humming(name, sound.hum, marks, time), ...MIRRORS[name].rings.map(([, , t, big], i) => ({ at: t, graph: { matter: 'plash' }, gain: 0.035 * big, seed: 2 + i }))] : []),
};
