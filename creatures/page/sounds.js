// Paper: a stiff cloth, heard wherever it is bent; a drop on it; the air as it flies. The rain it is out in is asked of the world.
import { PAPERS } from "../../acts/papers.js";
import { LONG, WIDE } from "../../motion/paper.js";
import { creased, raining, through } from "../../sound/handled.js";
import { dripped } from "../../sound/touched.js";
export const SOUNDS = Object.fromEntries(Object.entries(PAPERS).map(([name, S]) => [name, (time, { weather }) => {
    const bends = ['arch', 'curl', 'nose', 'al', 'ar', 'bl', 'br', 'c', 'd'].flatMap((k) => { let was = 0; return (S.parts[k] ?? []).map(([t, v, over = 0.3]) => { const by = Math.abs(v - was); was = v; return [t, by, Math.max(0.05, over)]; }); }).filter(([t, by]) => t > 0 && t < time - 1 && by > 0.02);
    return [creased(bends, time - 0.1, LONG * WIDE),
        // (A great drop, 4 mm across, falls no faster than 8 m/s: as from 3.3 m.)
        ...(S.rain?.drops ?? []).flatMap((d, i) => dripped({ t: d.t, at: [d.on?.[0] ?? d.at[0], 0, 0], r: 0.002, from: 3.3, on: 'paper' }, 1 + i)),
        ...(S.rain?.falls ? [raining(weather.rain({ long: time - 0.1, a: S.rain.falls.map(([t, v, over]) => (over ? [t, v, over] : [t, v])) }))] : []),
        ...(S.flights ?? []).filter((f) => !f.floats && f.at < time - 1).map((f, i) => { const K = f.keys, long = Math.min(K.at(-1)[0], time - f.at - 0.1), far = K.slice(1).reduce((s, k, j) => s + Math.hypot(k[1] - K[j][1], k[2] - K[j][2], k[3] - K[j][3]), 0); return through(f.at, long, 1.5 * far / K.at(-1)[0], WIDE, 21 + i); }),
    ];
}]));
