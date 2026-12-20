// How each flier goes: the settings flight.js makes its motion from. `slow`: how much slower its slow film goes.
export const FLY = {
    // A honeybee looking about before a flower: 230 beats a second, its wings swept ahead and back, short shifts between hovers.
    bee: {
        time: 4, gravity: 9.81 * 100, slow: 80, push: 22, level: 0.6, nose: 0.25,
        wings: { fore: { beats: 920, tilt: 16, mid: 4, amp: 52, attack: 42, turnLag: -0.01, twist: 12, bend: 0.035 } },
        go: { x: [[0.5, 0.22, 0.16], [1.5, 0.3, -0.26], [2.9, 0.25, 0.1]], y: [[0.6, 0.35, 0.08], [2.0, 0.4, -0.13], [3.3, 0.3, 0.05]], z: [[1.1, 0.3, 0.14], [2.4, 0.22, -0.2], [3.4, 0.35, 0.06]] }, lean: 0.045,
        sway: { x: [[0.01, 0.2, 5], [0.006, 0.5, 11]], y: [[0.008, 0.1, 7], [0.005, 0.3, 12]], z: [[0.008, 0.6, 6]] }, bob: 0.4,
        turn: {
            thorax: [[-0.28, [0.03, 0.2, 3], [0.014, 0.4, 9]], [0, [0.14, 0.3, 1], [0.07, 0.1, 2], [0.015, 0.4, 9]], [0, [0.03, 0.3, 4]]],
            head: [[0, [0.05, 0.1, 3]], [0, [0.06, 0.25, 2], [0.03, 0.6, 5]], [0]],
            ab0: [[-0.1, [0.04, 0.5, 2]], [0, [0.03, 0.3, 3]]], ab1: [[-0.12, [0.045, 0.52, 2], [0.022, 0.2, 14]], [0, [0.03, 0.34, 3]]],
            'feel+0': [[0, [0.12, 0.1, 5]], [0, [0.1, 0.3, 4]]], 'feel-0': [[0, [0.12, 0.35, 5]], [0, [0.1, 0.7, 4]]], 'feel+1': [[0, [0.16, 0.12, 5]]], 'feel-1': [[0, [0.16, 0.4, 5]]],
            ...Object.fromEntries(['fore', 'mid', 'hind'].flatMap((n, i) => ['+', '-'].flatMap((k, j) => [[`${n}${k}0`, [[0, [0.05, 0.3 + 0.1 * i + 0.05 * j, 3], [0.02, 0.2 * i + 0.4 * j, 8]], [0, [0.03, 0.2, 2]]]], [`${n}${k}1`, [[0, [0.07, 0.36 + 0.1 * i + 0.05 * j, 3]]]], [`${n}${k}2`, [[0, [0.09, 0.4 + 0.1 * i + 0.05 * j, 3]]]]]))),
        },
    },
    // A dragonfly on its beat: it hangs, darts, stops dead and hangs. 35 beats a second, hind wings before its fore ones.
    dragonfly: {
        time: 4, gravity: 9.81 * 21, slow: 16, push: 30, level: 0.9, nose: 0, overlap: 0.04,
        wings: { fore: { beats: 140, tilt: 42, mid: 6, amp: 34, attack: 56, up: 16, twist: 10, bend: 0.05 }, hind: { beats: 140, tilt: 42, mid: 2, amp: 32, attack: 56, up: 16, twist: 10, bend: 0.05, lag: -0.28 } },
        go: { z: [[0.9, 0.18, 1.5], [2.5, 0.24, 1.8], [3.3, 0.3, -0.3]], x: [[0.95, 0.2, 0.25], [2.45, 0.3, -0.25]], y: [[1.0, 0.25, 0.15], [2.6, 0.3, -0.15]] }, lean: 0.0045,
        sway: { x: [[0.008, 0.3, 5]], y: [[0.012, 0.1, 6]] }, bob: 0.5,
        turn: {
            thorax: [[-0.08, [0.012, 0.2, 5]], [0, [0.1, 0.3, 1], [0.05, 0.75, 2]], [0, [0.02, 0.3, 5]]], head: [[0], [0, [0.16, 0.2, 2], [0.08, 0.6, 3]], [0, [0.1, 0.4, 2]]],
            ...Object.fromEntries([0, 1, 2, 3].map((i) => [`ab${i}`, [[0.012, [0.016, 0.3 + 0.04 * i, 4], [0.01, 0.1 * i, 9]], [0, [0.02, 0.35 + 0.05 * i, 2]]]])),
            ...Object.fromEntries(['fore', 'mid', 'hind'].flatMap((n, i) => ['+', '-'].map((k, j) => [`${n}${k}0`, [[0, [0.03, 0.2 * i + 0.3 * j, 4]]]]))),
        },
    },
    // A monarch going by: bursts of deep beats, nine a second, then its wings held in a V; every beat throws its body.
    butterfly: {
        time: 4, gravity: 9.81 * 21, slow: 6, push: 40, ease: 0.11, sink: 0.42, bob: 1.3, level: 0.5, nose: 0.1,
        wings: { fore: { beats: 36, tilt: 80, mid: 18, amp: 54, attack: 82, up: 40, twist: 12, bend: 0.06, turnLag: 0.02 }, hind: { beats: 36, tilt: 80, mid: 18, amp: 50, attack: 84, up: 46, twist: 8, bend: 0.07, turnLag: 0.02, lag: 0.02 } },
        glides: [[[1.0, 1.55], 22], [[2.95, 3.35], 30]], overlap: 1,
        go: { z: Array.from({ length: 4 }, (_, i) => [0.5 + i, 1, 1.5]) }, lean: 0,
        sway: { x: [[0.12, 0.3, 1], [0.06, 0.1, 2], [0.02, 0.4, 5]], y: [[0.05, 0.2, 3]], z: [[0.08, 0.6, 1]] },
        thrown: { thorax: [9, 0.3], ab0: [-13, 0.36], ab1: [-7, 0.42] },
        turn: {
            thorax: [[-0.2, [0.06, 0.4, 2]], [0, [0.2, 0.05, 1], [0.1, 0.8, 2], [0.03, 0.3, 5]], [0, [0.12, 0.55, 1], [0.08, 0.3, 2], [0.03, 0.1, 5]]], ab0: [[0.04]], ab1: [[0.06]],
            'feel+0': [[0, [0.05, 0.1, 7]], [0, [0.04, 0.3, 3]]], 'feel-0': [[0, [0.05, 0.3, 7]], [0, [0.04, 0.7, 3]]],
        },
    },
};
