// Lanterns (viewer/lantern.js's): each fills and shuts, and the air is put out of it; in step from 12 s, and all at once as they take fright.
import { some } from "../../sound/kit.js";
export const SOUNDS = {
    lanterns: (time, { air }) => Array.from({ length: 9 }, (_, i) => i).flatMap((i) => { const out = []; for (let t = 3.6 * some(i), n = 0; t < time - 2; n++) { const step = t > 14 && t < 28 ? Math.round(t / 3.6) * 3.6 + 0.12 * some(i, 0.31) : t; out.push({ at: step, graph: air({ long: 1.5, f: [[0, 420 + 300 * some(i)], [0.5, 700 + 420 * some(i)], [1.5, 380]], a: [[0, 0], [0.35, 1], [1.5, 0]], q: 1.4 }), gain: 0.1, seed: 1 + i, pan: 1.5 * some(i, 0.382) - 0.75 }); t += 3.6; } return [...out, { at: 29 + 0.5 * some(i), graph: air({ long: 0.6, f: [[0, 1500], [0.6, 600]], a: [[0, 0], [0.04, 1], [0.6, 0]], q: 0.9 }), gain: 0.07, seed: 20 + i, pan: 1.5 * some(i, 0.382) - 0.75 }]; }),
};
