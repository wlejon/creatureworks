// A stag that is some stars (act.js's scores; viewer/starred.js draws him, and takes him from the sky to the ground and back).
// marks.stars: down: [[t, 0 in the sky .. 1 on the ground, over]...]; meet: when his stars come together, part: when they go; flung: [[t, how far, over]...] (his dust, thrown off him and back);
//   lost: { t, when he sneezes a star off, goes: when it has seen it is alone, home: when it is back }
const many = (from, n, every, f) => Array.from({ length: n }, (_, i) => f(from + every * i, i)).flat();
const R = Math.PI / 2;
export const STARS = {
    // Some stars are a stag. One knew that. But then one of them shuts and opens, and he turns his head. He has been looking at that meadow down there for a very long time.
    // He paws at the sky, to see; and walks down it. There is a ground, and it holds him up. Wherever he has trodden there is a little light. He puts his nose in the grass. He has never smelled anything. It makes him sneeze.
    // It makes him want to be silly. He stands up on his hind legs; he shakes himself, and all of him flies about, and comes back. He looks at us. And then he looks up; they will have seen that he is not there.
    // He goes back up at a run, and stands as he stood. But he has sneezed one off. It sits down there in the grass. It looks left, and right. It jumps; it jumps. It goes home.
    stag_stars: {
        creature: 'stag', time: 80,
        marks: { stars: { down: [[14, 1, 8.5], [52.2, 0, 8.6]], meet: 1.5, part: 74.5, flung: [[32.1, 0.1, 0.12], [32.4, 0, 1.2], [44.4, 0.3, 0.5], [46.2, 0, 1.6]], lost: { t: 32.15, goes: 64.5, home: 70.5 } } },
        place: [[-0.8, -9.6, 0, R], [14, -9.6, 0, R], [23.4, 0, 0, R], [51.8, 0, 0, R], [52.4, 0.3, 0, R], [53.8, 2.4, 0, R], [60.4, 14.5, 0, R], [61.8, 15.6, 0, R], [81, 15.6, 0, R]],
        rears: [{ from: 37.2, to: 40.6, up: 0.75, rise: 1.0, falls: 0.8, gathers: 0.7 }],
        stamps: [{ leg: 3, t: 11.8, lift: 0.24, scrapes: 0.5, takes: 0.6 }, { leg: 3, t: 12.8, lift: 0.24, scrapes: 0.5, takes: 0.6 }, { leg: 1, t: 35.0, lift: 0.22, takes: 0.45 }, { leg: 3, t: 35.6, lift: 0.22, takes: 0.45 }, { leg: 1, t: 36.1, lift: 0.22, takes: 0.4 }],
        parts: {
            // (He is seen from his right.)
            look: [[-0.8, 0, 0, 0.2], [8.6, -1.15, 0.05, 1.3], [10.4, -0.55, 0.35, 0.9], [13.2, 0, 0.2, 0.8], [20.5, -0.1, 0.35, 1], [24.2, -0.5, 0.35, 0.8], [25.8, 0.4, 0.3, 0.9], [27.2, 0, 0.1, 0.6], [33.4, -0.35, 0.1, 0.5], [34.6, 0.35, 0, 0.5], [36, 0, 0, 0.5], [41.6, -0.3, 0, 0.5], [47.2, -1.2, 0.05, 1.1], [50.4, 0, -0.25, 0.8], [62.6, -0.9, 0.3, 1.2], [66, 0, 0, 1.4], [71.0, -0.5, 0.1, 0.4], [73, 0, 0, 1.2]],
            tilt: [[9.6, 0.12, 0.5], [11, 0, 0.5], [48.2, -0.16, 0.6], [50, 0, 0.5]],
            bow: [[-0.8, -0.05, 0.2], [10.4, 0.5, 0.9], [13.6, 0.15, 0.8], [20.5, 0.4, 1], [24.2, 0.95, 0.9], [27.2, 1.85, 1.3], [31.2, 1.2, 0.4], [31.7, 0.7, 0.35], [32.1, 1.5, 0.12], [32.7, 0.9, 0.6], [34.2, 0.0, 0.5], [41.6, 0.1, 0.6], [43.6, 0.5, 0.5], [46.6, -0.05, 0.8], [50.4, -0.25, 0.8], [52, 0.25, 0.5], [60.8, 0.0, 1], [63, 0.3, 1], [66, -0.05, 1.4]],
            nod: [[-0.8, 0, 0.2], [10.4, 0.3, 0.8], [13.6, 0, 0.6], [24.2, 0.35, 0.7], [27.2, 0.05, 1], [28.6, 0.2, 0.2], [28.9, 0.05, 0.2], [29.4, 0.2, 0.2], [29.7, 0.05, 0.2], [31.3, -0.5, 0.6], [32.08, 0.45, 0.1], [32.8, 0, 0.4], [34.2, -0.15, 0.4], [43.6, 0.15, 0.4], [46.6, 0, 0.6], [50.4, -0.5, 0.8], [52, 0, 0.5], [63, 0.3, 1], [66, 0, 1.2]],
            ears: [[-0.8, -0.2, 0.2], [13.6, -0.6, 0.4], [27.2, 0.3, 0.6], [31.4, 0.9, 0.3], [32.6, -0.4, 0.4], [34.4, -0.9, 0.3], [42.8, 0.9, 0.3], [46.6, -0.7, 0.5], [52, 0.8, 0.4], [61, -0.6, 0.6], [66, -0.2, 1]], ears2: [[7.2, 1, 0.12], [7.5, 0, 0.15], [7.9, 1, 0.12], [8.2, 0, 0.2], [25, 0.8, 0.2], [26, 0, 0.2], [48.6, 0.9, 0.14], [49, 0, 0.2], [70.9, 1, 0.12], [71.3, 0, 0.2]],
            lid: [[-0.8, 0, 0.2], [6.2, 1, 0.1], [6.45, 0, 0.14], [31.4, 0.8, 0.4], [32, 1, 0.08], [32.5, 0, 0.2], [43.4, 0.9, 0.2], [46, 0, 0.3], [49.2, 1, 0.14], [49.5, 0, 0.16], [71.6, 1, 0.1], [71.85, 0, 0.14]],
            holds: [[31.2, 1, 0.2], [32.1, 0, 0.1]], breath: [[31.3, 1.4, 0.6], [32.05, -1.4, 0.12], [33, 0, 0.6], [43, 1, 0.5], [47, 0, 1]], jaw: [[32.05, 0.2, 0.08], [32.3, 0, 0.2]],
            sink: [[14, -0.01, 0.4], [21.6, 0.06, 0.25], [22.3, 0, 0.6], [31.6, -0.015, 0.4], [32.1, 0.05, 0.12], [32.8, 0, 0.4], [36.8, 0.06, 0.35], [37.6, 0, 0.4], [40.9, 0.06, 0.2], [41.6, 0, 0.5], [43.6, 0.03, 0.4], [46.4, 0, 0.6], [51.7, 0.05, 0.35], [52.5, 0, 0.4]], tip: [[27.2, 0.05, 1], [34, 0, 0.6], [50.4, -0.05, 0.8], [52, 0.03, 0.5], [60.8, 0, 0.8]], arch: [[27.2, 0.04, 1], [31.4, -0.04, 0.5], [32.1, 0.09, 0.1], [33, 0, 0.5], [43.6, 0.05, 0.4], [46.6, 0, 0.6]],
            shake: [[43.8, 1, 0.2], [45.9, 0, 0.5]], roll: many(43.9, 8, 0.25, (t, i) => [[t, i % 2 ? 0.05 : -0.05, 0.22]]).concat([[46.1, 0, 0.3]]), wring: many(43.9, 8, 0.25, (t, i) => [[t, i % 2 ? 0.35 : -0.35, 0.22]]).concat([[46.1, 0, 0.4]]),
            lift: [[-0.8, 0.15, 0.2], [33.4, 0.8, 0.3], [42, 0.3, 0.6], [51.6, 0.9, 0.3], [62, 0.15, 1]], swing: [[35.2, 0.7, 0.2], [35.6, -0.7, 0.25], [36, 0.7, 0.25], [36.4, 0, 0.3], [44, 0.6, 0.15], [44.3, -0.6, 0.2], [44.6, 0.6, 0.2], [44.9, -0.6, 0.2], [45.3, 0, 0.3]],
        },
    },
};
