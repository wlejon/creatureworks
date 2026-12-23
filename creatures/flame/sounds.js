// A fire is heard as tall as it stands (sound/things.js), in the wind of its own act; its voice is breath.
import { FLAMES } from "../../acts/flames.js";
import { blowing, burning } from "../../sound/things.js";
export const WIND = Object.fromEntries(Object.entries(FLAMES).map(([name, S]) => [name, blowing(S.wind)]));
export const VOICES = Object.fromEntries(Object.entries(FLAMES).map(([name, S]) => [name, (time, { throat }) => {
    // (A height, and how long it takes to come to it.)
    const tall = [[0, S.parts.tall[0][1]]]; for (const [t, v, over = 0.3] of S.parts.tall) if (t > 0) { const at = Math.max(t, tall.at(-1)[0] + 1e-3); tall.push([at, tall.at(-1)[1]], [at + over, v]); }
    return [...burning(tall.filter(([t]) => t < time), time), ...S.parts.mouth.filter((m) => m[1] >= 0.5 && m[0] < time - 1).map(([t, v], i) => ({ at: t, graph: throat({ long: 0.4, f: [[0, 420], [0.03, 620 + 160 * v, 0.14], [0.2, 430, 0.18]], a: [[0, 0], [0.01, v, 0.06], [0.16, 0, 0.2]], vowel: 'o', tract: 1.9, breath: 1.6, open: 0.75 }), gain: 0.2, seed: 11 + i }))];
}]));
