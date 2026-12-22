// Breath that smokes in the cold (marks.steam): out of its nose each time its ribs go in, and out of its mouth, in a long plume, when it roars.
//   steam(scene, read, g (gone.js's), [{ t, over, hard }...], { rate (breaths a second), mouth: { bone, at, way }, nose }) -> { draw(t), destroy() }
import { dusty } from "./breaks.js";
const seeded = (s) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
/** Where each creature's breath comes from, as it was made. */
export const COLD = { stag: { rate: 0.5, mouth: { bone: 'head', at: [0, 1.262, 0.965], way: [0, 0.06, 1] }, nose: { bone: 'head', at: [0.022, 1.3, 0.985], way: [0.35, -0.45, 0.8] } },
    lynx: { rate: 0.42, size: 0.5, mouth: { bone: 'head', at: [0, 0.642, 0.606], way: [0, 0.05, 1] }, nose: { bone: 'head', at: [0.008, 0.665, 0.614], way: [0.3, -0.4, 0.85] } } };
// (size: how big its puffs are, against a stag's.)
export function steam(scene, read, g, list, { rate, mouth, nose, size: big = 1 }) {
    const random = seeded(91), some = () => random() + random() - 1, puffs = [], out = g.carried(mouth.bone), end = g.time - 0.05;
    const puff = (t, from, speed, size, lasts, wide) => { const q = out(Math.min(end, Math.max(0, t)), from.at, from.way); puffs.push({ t, at: q.at, go: q.way.map((w, e) => speed * (w + wide * some()) + (e === 1 ? 0.05 : e === 2 ? 0.04 : 0.1)), size: big * size, lasts, falls: -0.012 }); };
    for (const { t, over, hard } of list) { const n = Math.ceil(over * 30 + 4); for (let i = 0; i < n; i++) { const u = (i + random()) / n; puff(t + over * u, mouth, hard * (1.9 - 0.9 * u) * (0.85 + 0.3 * random()), (0.2 + 0.16 * random()) * hard, 2.6 + 1.6 * random(), 0.1); } }
    for (let t = 0.6; t < g.time; t += 1 / rate) if (!list.some((r) => t > r.t - 1.6 && t < r.t + r.over + 1)) for (let i = 0; i < 4; i++) for (const s of [1, -1]) puff(t + 0.12 * i + 0.05 * random(), { at: [s * nose.at[0], nose.at[1], nose.at[2]], way: [s * nose.way[0], nose.way[1], nose.way[2]] }, 0.5, 0.1 + 0.04 * random(), 1.1 + 0.5 * random(), 0.12);
    return dusty(scene, read, puffs.sort((a, b) => a.t - b.t), [0.95, 0.98, 1.04], 14);
}
