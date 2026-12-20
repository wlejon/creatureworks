// The eagle, snowed on: it sits as birds do, breathes in, sneezes, and shakes the snow off itself onto the snow.
import { SITS } from "../../motion/rime.js";
export const SOUNDS = {
    eagle_snowed(time, { perched, air, tread, sound }) {
        const S = SITS.eagle_snowed;
        return [...perched({ ...S.spec, time, once: true }, time, { weight: sound.weight }), { at: S.sneeze - 1.1, graph: air({ long: 1.0, f: [[0, 900], [1, 1900]], a: [[0, 0], [0.8, 1], [1, 0]], q: 1.1 }), gain: 0.07, seed: 2 }, { at: S.sneeze, graph: air({ long: 0.3, f: [[0, 2600], [0.3, 1300]], a: [[0, 0], [0.008, 1], [0.08, 0.3], [0.3, 0]], q: 0.7 }), gain: 0.34, seed: 1 }, ...[0, 0.35, 0.7, 1.05, 1.4].map((d, i) => ({ at: S.shake[0] + 0.5 + d, graph: tread(0.12, 'snow', { hard: 0.6 }), gain: 0.09, seed: 1 + i, pan: i % 2 ? 0.2 : -0.2 }))];
    },
};
