// A drop: a splash and bubbles whenever it becomes something else; a note each time it lands.
import { OOZES } from "../../acts/oozes.js";
import { some } from "../../sound/kit.js";
export const SOUNDS = Object.fromEntries(Object.entries(OOZES).map(([name, S]) => [name, (time, { bloop, swish, ground }) => [
    ...(S.start?.up ? [{ at: Math.sqrt(2 * S.start.up / 9.81), graph: swish(0.7, 2600, 500, 'white'), gain: 0.5 }, { at: Math.sqrt(2 * S.start.up / 9.81), graph: { matter: 'flop', pats: 4, ground }, gain: 0.5 }] : []),
    ...S.wishes.filter((w) => w.t > 0 && w.t < time - 1).flatMap((w, i) => Array.from({ length: 7 }, (_, j) => { const u = some(j, 0.414), f = 190 + 420 * some(i + 3 * j); return { at: w.t + 0.1 + 0.95 * u * (w.over ?? 1), graph: bloop(0.16 + 0.12 * some(j), f, f * (w.form === 'pool' ? 0.55 : 1.9)), gain: 0.16, pan: 0.5 * (some(j + i) - 0.5), seed: 1 + j }; })),
    ...(S.hops ?? []).flatMap((h, i) => [{ at: h.t, graph: bloop(0.2, 170, 430 + 260 * h.up), gain: 0.3, seed: 3 + i }, { at: h.t + h.air + 0.16, graph: bloop(0.28, 330, 120), gain: 0.36, seed: 5 + i }, { at: h.t + h.air + 0.16, graph: swish(0.22, 1900, 500, 'white'), gain: 0.08 + 0.12 * h.up, seed: 7 + i }]),
]]));
