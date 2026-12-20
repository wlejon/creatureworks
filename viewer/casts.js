// Dust that a creature throws, scrapes up or shakes out of itself (marks.casts): it leaves the part it comes from the way that part points, and hangs.
//   casts(scene, read, g (gone.js's), [{ t, over, n, bone, speed, size, up, about, above }...], color) -> { draw(t), destroy() }
import { dusty } from "./breaks.js";
const seeded = (s) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
export function casts(scene, read, g, list, color = [0.4, 0.21, 0.11], thick = 34) {   // (color and thick: marks.dust)
    const random = seeded(57), puffs = [], some = () => random() + random() - 1;
    for (const { t, over, n, bone, speed, size, up = 0, about = 0.05, above = 0 } of list) {
        const own = bone ?? g.names.filter((b) => /^trunk/.test(b)).at(-1), r = g.rest(own), f = g.carried(own), end = bone ? r : [r[0], r[1] - 0.09, r[2]];
        for (let i = 0; i < n; i++) { const u = (i + random()) / n, at = t + over * u, q = f(Math.min(at, g.time - 0.05), [end[0] + about * some(), end[1] + above + about * some(), end[2] + about * some()], bone ? [some(), 0.2, some()] : [0, -1, 0]), v = speed * (0.45 + 0.75 * random()) * (bone ? 1 : 1 - 0.5 * u); puffs.push({ t: at, at: q.at, go: q.way.map((w, e) => v * (w + (bone ? 0 : 0.22 * some())) + (e === 1 ? up : 0)), size: size * (0.55 + 0.6 * random()), falls: bone ? 0.12 : 0.25 + 0.5 * random(), lasts: 2.2 + 2.4 * random() }); }
    }
    return dusty(scene, read, puffs.sort((a, b) => a.t - b.t), color, thick);
}
