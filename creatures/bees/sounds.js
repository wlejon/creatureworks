// The hive: she tells it with her wings; each straight run of her dance is a buzz, beaten as her body wags.
import { HIVES } from "../../motion/hive.js";
import { clamp } from "../../sound/kit.js";
export const SOUNDS = {
    bees_tell() {
        const she = HIVES.bees_tell.who.find((w) => w.name === 'she').score.parts.waggle, runs = []; for (let i = 0; i + 1 < she.length; i++) if (she[i][1] > 0 && she[i + 1][1] === 0) runs.push([she[i][0], she[i + 1][0], she[i][1]]);
        return runs.map(([a, b, k], i) => { const long = b - a + 0.1, beats = []; for (let t = 0; t < long; t += 1 / 15) beats.push([t, 0.12], [t + 0.02, 1], [t + 0.045, 0.2]); return { at: a, graph: { nodes: { a: { type: 'track', frames: beats.map(([time, value]) => ({ time, value })) }, f: { type: 'noise', color: 'brown', gain: 9 }, m: { type: 'mix', inputs: [262, 'f'] }, o: { type: 'osc', wave: 'saw', freq: 'm' }, b: { type: 'filter', mode: 'lowpass', input: 'o', cutoff: 1500, q: 0.7, gain: 'a' } }, output: 'b', duration: long }, gain: 0.1 * clamp(k, 0.5, 1.2), seed: 2 + i }; });
    },
};
