// How each crawler goes: the settings crawl.js makes its motion from. A clip is some steps long, so that what is slower than
// its steps (its feelers, its looking about) has room.
/** Every leg's: `of(i, side)` for the i-th of a side. Legs in the body's order: its left's, then its right's. */
const both = (n, of) => [1, -1].flatMap((s) => Array.from({ length: n }, (_, i) => of(i, s)));
export const CRAWL = {
    // Six steps a second: a hind, the middle across from it and the fore of its side down while the other three swing.
    ant_run: {
        strides: 4, time: 0.16, speed: 0.8 / 0.16, ride: 0, bob: 0.004, sway: [0, [0.012, 0.1, 4]],
        // (hind, mid, fore.)
        legs: both(3, (i, s) => ({ on: ((i % 2 ? 0.5 : 0) + (s > 0 ? 0 : 0.5) + [0, 0.03, 0.06][i]) % 1, duty: 0.58, lift: [0.1, 0.1, 0.11][i], out: [0, 0, 0.05][i], ahead: [0, 0, 0.03][i], tuck: [0.02, 0.05, 0.04][i] })),
        turn: {
            chest: [[0, [0.012, 0.1, 8]], [0, [0.03, 0.05, 4], [0.02, 0.3, 1]], [0, [0.02, 0.2, 4]]],
            head: [[0.03, [0.03, 0.3, 2], [0.012, 0.15, 8]], [0, [-0.025, 0.07, 4], [0.07, 0.4, 1]], [0, [0.03, 0.6, 1]]],
            node: [[0, [0.015, 0.16, 8]], [0, [-0.025, 0.1, 4]]], gaster: [[0.03, [0.02, 0.22, 8], [0.02, 0.5, 1]], [0, [-0.03, 0.14, 4], [0.02, 0.8, 1]]],
            'jaw+': [[0], [0.03, [0.03, 0.2, 1]]], 'jaw-': [[0], [-0.03, [-0.03, 0.2, 1]]],
            // (Its feelers never still, nor together: each sweeps out and in and taps the ground ahead.)
            'feel+0': [[0.05, [0.12, 0.2, 2]], [0, [0.2, 0.1, 2], [0.1, 0.5, 3]], [0]], 'feel-0': [[0.05, [0.12, 0.62, 2]], [0, [0.2, 0.42, 2], [0.1, 0.15, 3]], [0]],
            'feel+1': [[0.05, [0.22, 0.25, 4], [0.1, 0.1, 3]], [0, [0.14, 0.2, 2]]], 'feel-1': [[0.05, [0.22, 0.4, 4], [0.1, 0.6, 3]], [0, [0.14, 0.5, 2]]],
            'feel+2': [[0, [0.1, 0.28, 4]], [0, [0.08, 0.24, 2]]], 'feel-2': [[0, [0.1, 0.43, 4]], [0, [0.08, 0.54, 2]]], 'feel+3': [[0, [0.08, 0.3, 4]]], 'feel-3': [[0, [0.08, 0.45, 4]]],
        },
        plan: { pairs: [0, 1, 2].map((i) => ({ legs: [i, i + 3], lag: [0.1, 0.4] })) },
    },
    // Four feet and four, each a little after the one behind it.
    spider_walk: {
        strides: 4, time: 0.42, speed: 0.62 / 0.42, ride: 0, bob: 0.004, sway: [0, [0.006, 0.1, 4]],
        // (4, 3, 2, 1, from its tail.)
        legs: both(4, (i, s) => ({ on: ((i % 2 ? 0.5 : 0) + (s > 0 ? 0 : 0.5) + 0.06 * i) % 1, duty: 0.62, lift: [0.13, 0.11, 0.14, 0.2][i], tuck: [0.03, 0.04, 0.04, 0.02][i] })),
        turn: {
            chest: [[0, [0.01, 0.2, 8]], [0, [0.02, 0.05, 4], [0.015, 0.4, 1]], [0, [0.012, 0.2, 4]]], abdomen: [[0.02, [0.018, 0.3, 8], [0.015, 0.5, 1]], [0, [-0.03, 0.1, 4]], [0, [0.015, 0.3, 4]]],
            'jaw+': [[0, [0.03, 0.3, 2]]], 'jaw-': [[0, [0.03, 0.36, 2]]],
            'palp+0': [[0, [0.1, 0.1, 3], [0.05, 0.3, 7]], [0, [0.06, 0.2, 2]]], 'palp-0': [[0, [0.1, 0.27, 3], [0.05, 0.36, 7]], [0, [0.06, 0.6, 2]]], 'palp+1': [[0, [0.16, 0.14, 3]]], 'palp-1': [[0, [0.16, 0.31, 3]]], 'palp+2': [[0, [0.12, 0.18, 3]]], 'palp-2': [[0, [0.12, 0.35, 3]]],
        },
        plan: { pairs: [0, 1, 2, 3].map((i) => ({ legs: [i, i + 4], lag: [0.1, 0.4] })) },
    },
    // Waves of steps run back along it, left against right, its body winding after its head.
    centipede_run: {
        strides: 4, time: 0.22, speed: 0.3 / 0.22, ride: 0.0, lift: 0.045, path: [0.055, 1],
        // (From its tail: the twentieth pair first. Each pair steps a little after the one ahead of it.)
        legs: both(20, (i, s) => ({ on: (0.14 * (19 - i) + (s > 0 ? 0 : 0.5)) % 1, duty: 0.56, tuck: 0.01 })),
        turn: {
            head: [[0, [0.03, 0.3, 2]], [0, [0.1, 0.1, 1], [0.05, 0.4, 2]]],
            ...Object.fromEntries(['+', '-'].flatMap((k, j) => Array.from({ length: 5 }, (_, i) => [`feel${k}${i}`, [[0, [0.07 + 0.02 * i, (0.1 + 0.4 * j + 0.05 * i) % 1, 3]], [0, [0.1 + 0.02 * i, (0.3 * j + 0.06 * i) % 1, 2], [0.04, 0.2 + 0.5 * j, 5]]]]))),
            ...Object.fromEntries(['+', '-'].flatMap((k, j) => Array.from({ length: 3 }, (_, i) => [`trail${k}${i}`, [[0, [0.03, 0.2 * j + 0.1 * i, 2]], [0, [0.07, (0.3 + 0.1 * i) % 1, 1], [0.03, 0.5 * j, 4]]]]))),
            'fang+': [[0], [0.02, [0.04, 0.3, 1]]], 'fang-': [[0], [-0.02, [-0.04, 0.3, 1]]],
        },
        plan: { pairs: Array.from({ length: 20 }, (_, i) => ({ legs: [i, i + 20], lag: [0.1, 0.4] })) },
    },
};
