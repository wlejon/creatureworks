// A shadow on a wall, that has a mind of its own. It does as the one it belongs to does, as long as it cares to.
//   shaded(act, state (viewer/pips.js's: t -> what that one is doing)) -> at(t) -> { x, y, size, wide, tall, lean, face, legs, bend, plume, feet: [x, y, x, y], horns, gape, eyes, arms, flap, claws, anger, dark, sun }
// Places are in the plane the one it belongs to stands in, seen from the sun (m). act: { time, light: keys (the sun, 0..1), parts: { channel: [[t, value, over]...] } }
// `does`: how much of it is what that one does (1), or its own (0); `late` how far behind (s); `springs` the same of how high it is off the ground; what is its own by itself: `leans` is added to either.
import { LEG } from "./pips.js";
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
const REST = { does: 1, springs: 1, late: 0, x: 0, y: 0, size: 1, wide: 1, tall: 1, lean: 0, leans: 0, face: 0, legs: 1, bend: 0, plume: 1, horns: 0, gape: 0, eyes: 0, arms: 0, flap: 0, claws: 0, anger: 0 };
/** Keys in a row, each gone to a little past and back again: what weighs nothing is quick. */
const keyed = (keys = [], rest) => (t) => { let v = rest; for (const [at, to, over = 0.3, past = 0.06] of keys) { if (t <= at) break; const u = clamp((t - at) / over), s = u * u * (3 - 2 * u); v = mix(v, to, s + past * Math.sin(Math.PI * u) * u * 2); } return v; };
export function shaded(act, state) {
    const ch = Object.fromEntries(Object.entries(REST).map(([k, r]) => [k, keyed(act.parts[k], r)])), sun = keyed(act.light, 1);
    /** What a sun behind one's back makes of that one: its side, its lean, its feet. */
    const cast = (t) => { const v = state(clamp(t, 0, act.time - 0.02)), s = Math.sin(v[3]), c = Math.cos(v[3]); return { x: v[0], y: v[1], z: v[2], lean: v[4] * s - v[5] * c, face: s, tall: v[6], wide: (1 / Math.sqrt(v[6])) * (1 + 0.1 * v[22]), legs: v[23], bend: v[12] * c + v[13] * s, feet: [v[14], v[15], v[18], v[19]] }; };
    return (t) => {
        const own = Object.fromEntries(Object.entries(ch).map(([k, f]) => [k, f(t)])), p = cast(t - own.late), k = clamp(own.does), o = { ...own, z: mix(-0.3, cast(t).z, k) /* (by itself it keeps close to the wall) */, sun: clamp(sun(t)) };
        for (const e of ['x', 'lean', 'face', 'tall', 'wide', 'legs', 'bend']) o[e] = mix(own[e], p[e], k);
        o.lean += own.leans; o.y = own.y + p.y * clamp(own.springs); o.size = mix(own.size, 1, k);
        // (Its feet: where that one's are, or under it, a stride apart.)
        const mine = [o.x - 0.05 * o.size * o.wide, o.y, o.x + 0.05 * o.size * o.wide, o.y]; o.feet = mine.map((m, i) => mix(m, p.feet[i] + (i % 2 ? own.y + p.y * (clamp(own.springs) - 1) : 0), k));
        return o;
    };
}
const many = (from, n, every, f) => Array.from({ length: n }, (_, i) => f(from + every * i, i)).flat();
export const SHADES = {
    // It comes along by a wall in the sun with its shadow, and stops; and it thinks there was something. It puts its head on one side, and so does that. And on the other; and that does not.
    // It has been a shadow all its life. It stretches. It can be anything: it shows what. Oh. That was too much. It makes itself small, and comes and sits by. Well, then: can you do this?
    // A cloud goes over, and there is nobody there. And then there is. On they go. (It looks at you for a moment first.)
    pips_shade: {
        time: 64, light: [[47.0, 0.12, 2.2, 0], [53.8, 1, 1.6, 0]],
        // (How far off it is seen from, what is looked at: [t, times, x, y, over].)
        view: [[0, 0.74, -0.45, 0.42, 1], [1.2, 0.64, 0.06, 0.38, 3], [14.6, 0.7, -0.08, 0.42, 2], [18.8, 0.98, 0.0, 0.64, 2.2], [26.4, 0.74, -0.2, 0.36, 3], [38.6, 0.74, -0.08, 0.44, 2], [46.8, 0.68, -0.06, 0.4, 3], [58.6, 0.74, 0.42, 0.42, 3.5]],
        parts: {
            does: [[14.2, 0, 0.5], [61.0, 1, 1.5, 0]], late: [[4.6, 0.2, 0.3], [7.2, 0.1, 0.3], [60, 0, 0.2]], springs: [[11.2, 0, 0.1, 0], [61.5, 1, 0.5, 0]], leans: [[9.05, 0.62, 0.22], [10.15, 0, 0.1]],
            x: [[14.2, -0.1, 0.4], [19.4, 0.12, 1.6], [26.6, 0.3, 1.0], [28.6, 0.2, 0.9], [34.2, 0.26, 0.6], [40.2, 0.12, 0.8], [42.3, 0.34, 0.8], [44.4, 0.18, 0.8], [59.7, 0.1, 0.25], [60.1, 0.9, 0.5, 0], [60.6, 1.9, 0.6, 0], [61.2, 2.6, 0.9, 0]],
            y: [[12.5, 0.27, 0.17, 0], [12.67, 0, 0.17, 0], ...[[34.6, 0.1, 0.15], [36.2, 0.24, 0.19], [38.2, 0.42, 0.25], [54.9, 0.12, 0.15], [55.3, 0.12, 0.15], [55.7, 0.12, 0.15]].flatMap(([t, h, o]) => [[t, h, o, 0], [t + o, 0, o, 0]]), ...many(40.2, 11, 0.5, (t, i) => [[t, 0.16 + 0.1 * (i % 2), 0.22, 0], [t + 0.22, 0, 0.22, 0]]), ...many(60.1, 3, 0.4, (t) => [[t, 0.12, 0.18, 0], [t + 0.18, 0, 0.18, 0]])],
            size: [[18.6, 0.8, 0.5], [19.4, 1.7, 0.7], [20.4, 2.9, 0.9, 0.14], [25.9, 2.5, 0.8], [26.9, 1.5, 0.9], [28.4, 0.72, 0.9], [33.0, 0.9, 0.5], [38.0, 1.1, 0.4], [46.2, 1.0, 0.6]],
            tall: [[14.3, 0.8, 0.3], [14.8, 1.32, 0.9], [16.4, 0.72, 0.3], [17.2, 1, 0.4], [18.6, 0.7, 0.4], [19.4, 1.1, 0.6], [21.8, 1.18, 0.2], [22.2, 1.06, 0.3], [23.0, 1.2, 0.2], [23.5, 1.05, 0.3], [25.9, 0.95, 0.5], [28.4, 0.78, 0.9], [33.0, 1, 0.4], [34.4, 0.75, 0.16], [34.6, 1.1, 0.1], [35.0, 0.85, 0.1], [35.2, 1, 0.2], [36.0, 0.7, 0.16], [36.2, 1.15, 0.12], [36.6, 0.8, 0.1], [36.8, 1, 0.2], [37.9, 0.6, 0.25], [38.2, 1.25, 0.12], [38.7, 0.72, 0.12], [38.9, 1, 0.25], ...many(40.14, 11, 0.5, (t) => [[t, 0.8, 0.07], [t + 0.08, 1.12, 0.14]]), [45.7, 1, 0.3], [49, 1.08, 0.4], [59.1, 1.1, 0.4]],
            wide: [[14.8, 0.82, 0.9], [16.4, 1.1, 0.3], [17.2, 1, 0.4], [18.6, 1.15, 0.4], [19.4, 1.1, 0.6], [28.4, 1.1, 0.6], [33, 1, 0.4], ...many(41.2, 4, 1.0, (t) => [[t, 0.35, 0.16, 0], [t + 0.16, 1, 0.18, 0], [t + 0.36, 0.35, 0.16, 0], [t + 0.52, 1, 0.2, 0]])],
            lean: [[14.8, -0.28, 0.5], [15.5, 0.28, 0.6], [16.4, 0.95, 0.4], [17.2, 0, 0.45], [20.4, -0.08, 0.6], [22.2, 0.1, 0.5], [23.2, -0.1, 0.5], [26.0, 0.0, 0.4], [26.9, -0.26, 0.7], [28.4, -0.1, 0.6], [29.6, -0.34, 1.0], [33.0, 0.0, 0.4], [33.7, -0.4, 0.3], [34.4, 0, 0.2], ...many(40.2, 11, 0.5, (t, i) => [[t, i % 2 ? 0.2 : -0.2, 0.3]]), [45.7, 0, 0.4], [55.9, 0, 0.3], [58.4, 0.16, 0.5], [59.6, 0, 0.2], [60.1, 0.3, 0.2]],
            face: [[14.2, -0.4, 0.4], [17.2, 0.0, 0.4], [18.6, -0.6, 0.4], [20, 0, 0.5], [26.9, -0.7, 0.6], [33.0, -0.8, 0.3], [40.2, 0, 0.3], [45.6, -0.8, 0.4], [48.6, 0.0, 0.4], [53, -0.8, 0.3], [58.2, 0, 0.4], [59.6, 1, 0.2]],
            legs: [[14.8, 1.5, 0.9], [16.4, 0.8, 0.3], [17.2, 1, 0.3], [18.6, 0.4, 0.4], [20.4, 0.8, 0.5], [28.4, 0.35, 0.8], [33.0, 1, 0.4]],
            bend: [...many(15.2, 4, 0.3, (t, i) => [[t, i % 2 ? 0.08 : -0.08, 0.28]]), [16.4, 0.12, 0.3], [17.2, 0, 0.4], [26.9, 0.05, 0.5], [28.4, 0.13, 0.8], [33, 0, 0.4], ...many(40.2, 11, 0.5, (t, i) => [[t + 0.08, i % 2 ? -0.09 : 0.09, 0.3]]), [45.8, 0, 0.4], ...many(58.5, 4, 0.26, (t, i) => [[t, i % 2 ? 0.09 : -0.09, 0.24]]), [59.7, -0.1, 0.2]],
            plume: [[15, 1.35, 0.7], [18.6, 0.8, 0.4], [20.4, 0.02, 0.5], [26.9, 0.8, 0.6], [28.4, 0.75, 0.6], [33, 1.1, 0.4]],
            horns: [[20.2, 1, 0.9, 0.2], [26.6, 0, 0.8, 0]], gape: [[15.3, 0.5, 0.45, 0], [16.1, 0, 0.3, 0], [20.9, 1, 0.5, 0.15], [22.2, 0.7, 0.3], [22.95, 1.1, 0.3], [24.4, 0.8, 0.5], [25.4, 0.1, 0.4, 0], [25.9, 0, 0.3, 0]],
            eyes: [[14.5, 0.8, 0.3, 0], [15.2, 0.05, 0.3, 0], [16.3, 0.8, 0.3, 0], [17.8, 0.05, 0.1, 0], [17.92, 0.8, 0.12, 0], [20.4, 1.15, 0.6], [25.3, 1.3, 0.3], [25.75, 0.05, 0.09, 0], [25.86, 1.3, 0.1, 0], [26.2, 0.05, 0.09, 0], [26.32, 1.2, 0.1, 0], [29.2, 0.7, 0.6, 0], [30.6, 0.05, 0.1, 0], [30.72, 0.7, 0.12, 0], [33.0, 0.95, 0.3, 0], [35.6, 0.05, 0.08, 0], [35.7, 0.95, 0.1, 0], [39.6, 0.4, 0.3, 0], [46, 0.9, 0.3, 0], [54.2, 1, 0.2, 0], [55.6, 0.35, 0.2, 0], [57.6, 0.9, 0.3, 0], [58.9, 0.05, 0.09, 0], [59.02, 0.9, 0.1, 0], [59.65, 1.3, 0.12, 0], [60.4, 0, 0.4, 0]],
            anger: [[20.3, 1, 0.6, 0], [25.2, 0, 0.3, 0], [26.9, -0.7, 0.5, 0], [33, 0, 0.4, 0]], claws: [[20.4, 1, 0.8, 0.2], [26.0, 0, 0.6, 0]],
            arms: [[14.9, 0.6, 0.7], [16.3, 0.2, 0.3], [17.2, 0, 0.4, 0], [20.2, 1, 0.8, 0.2], [26.2, 0.0, 0.8, 0], [38.0, 0.6, 0.2], [38.8, 0, 0.3, 0], [40.1, 0.75, 0.3], [45.8, 0, 0.5, 0], [54.5, 0.8, 0.3], [56.4, 0, 0.4, 0], [60.1, 0.5, 0.2], [61, 0, 0.5, 0]],
            flap: [[14.9, 1.2, 0.8], [16.3, -0.8, 0.4], [20.4, 0.9, 0.5], ...many(21.6, 9, 0.4, (t, i) => [[t, i % 2 ? 0.55 : 1.1, 0.34]]), [25.3, 0.2, 0.5], [38, -0.9, 0.2], [38.2, 1.2, 0.2], ...many(40.2, 11, 0.5, (t) => [[t, 1.2, 0.2], [t + 0.24, -0.7, 0.22]]), ...many(54.5, 6, 0.3, (t, i) => [[t, i % 2 ? 0.2 : 1.3, 0.26]]), ...many(60.1, 4, 0.2, (t, i) => [[t, i % 2 ? -0.5 : 1, 0.18]])],
        },
    },
};
