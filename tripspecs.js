// The flights trip.js makes: from the ground to a branch, and from the branch to the ground.
const EAGLE = { cruise: 7.5, rate: [2.7, 3.5], amp: [40, 56], mid: [10, 14], fold: [0.42, 0.5], wrist: [24, 32], pitch: [9, -7], bend: 24, down: 0.54, hold: { flap: 9, fore: 1, hand: 5, bend: 27 }, soft: 0.34, tuck: 0.55 };
export const TRIP = {
    // The eagle off a high branch: it drops, stoops with its wings drawn in, sweeps low with its feet thrown ahead, tears a heavy stick up for its
    // nest (a third of its own weight) and labours up with it. `via`: what a flight snatches on its way: { at (s after it leaves), take: [y, z], reach (degrees ahead), going: [vy, vz], pull: [ay, az] as it does, load (of its weight), down, carry }.
    eagle_snatch: {
        time: 12.4, show: 9.4, clear: 0.2, gravity: 9.81, breath: 0.45, heave: 1.4, tailHz: 2.6, tailGive: 0.4, fans: 5,
        perches: [{ at: [6.2, -17], round: 0.032, lean: -50, sag: 0.05, hz: 1.7 }, { at: [4.4, 31], round: 0.032, lean: -50, sag: 0.05, hz: 1.7, away: true }],
        flights: [{ go: 2.2, sink: 0.36, push: 0.17, air: 8, catch: 0.6, dip: -4, leap: [1.6, 66], land: [0.3, 1.2], reach: 42, lift: [-0.6, 0.4], brake: [0.1, -0.5], after: 0.25, fold: [0.5, 0.75], down: 0.8, glides: [[0.5, 2.75]], stoop: [0.7, 2.2, 0.34], early: 1.7, late: 0.5, deep: 0.5, most: 62,
            via: { at: 2.75, take: [0.026, 0], reach: 38, going: [-0.1, 7.2], pull: [0.35, -0.35], load: 0.34, down: 0.8, carry: 16, hangs: 0.3 } }],
        fly: EAGLE,
        moves: {
            yaw: [[0.3, 28, 0.16], [1.0, -10, 0.18], [1.5, 0, 0.14]], pitch: [[0.3, 16, 0.16], [1.0, 26, 0.18], [1.5, 34, 0.14], [3.3, 36, 0.4], [4.4, 30, 0.35], [5.1, 46, 0.2], [5.75, 8, 0.4], [7.2, -4, 0.5]], roll: [[0.3, 6, 0.16], [1.0, 0, 0.16]], crouch: [[1.5, 0.02, 0.35]], fluff: [[0.4, 0.6, 0.4], [1.3, 0, 0.5]],
        },
        flicks: [[0.32, 'blink', 1, 0.16], [1.02, 'blink', 1, 0.16], [6.4, 'blink', 1, 0.16], [0.5, 'fold', -0.1, 0.5], [0.7, 'cock', 8, 0.5]],
    },
    // A pigeon (4.2 times its size, so 4.2 times the pull): clattering up, quick beats all the way, upright as it brakes.
    pigeon: {
        time: 9.6, gravity: 9.81 * 4.2, breath: 1.2, tailHz: 4.5, tailGive: 0.5, fans: 4.5,
        perches: [{ at: [0, -10], lean: -24 }, { at: [4.6, 0], round: 0.06, lean: -30, sag: 0.06, hz: 2.6 }, { at: [0, 10], lean: -24 }],
        flights: [
            { go: 1.3, sink: 0.13, push: 0.1, air: 1.25, catch: 0.42, dip: -14, leap: [5.2, 28], land: [0.2, 2.2], reach: 32, lift: [0.1, 0.7], brake: [0.15, -0.75], after: 0.09, fold: [0.16, 0.3], down: 0.32 },
            { go: 5.0, sink: 0.14, push: 0.1, air: 1.3, catch: 0.45, dip: -6, leap: [3.6, 48], land: [-1.3, 2.4], reach: 30, lift: [-0.6, 0.5], brake: [0.5, -0.7], after: 0.08, fold: [0.14, 0.3], down: 0.32 },
        ],
        fly: { cruise: 13, rate: [6.8, 9], amp: [46, 68], mid: [8, 16], fold: [0.42, 0.55], wrist: [24, 38], pitch: [10, -8], bend: 20, down: 0.52, hold: { flap: 22, hand: 4, bend: 8 }, soft: 0.14, tuck: 0.22 },
        moves: {
            yaw: [[0.25, 34, 0.1], [0.75, -12, 0.12], [1.05, 0, 0.1], [3.45, -38, 0.12], [3.95, 30, 0.14], [4.5, 0, 0.11], [7.35, 40, 0.12], [7.95, -26, 0.14], [8.6, 8, 0.12]],
            pitch: [[0.75, -10, 0.12], [1.05, -18, 0.1], [1.5, -8, 0.3], [2.3, 8, 0.3], [2.85, 0, 0.2], [3.95, 14, 0.14], [4.5, 24, 0.11], [5.2, 12, 0.3], [6.2, 16, 0.3], [6.8, 0, 0.2], [7.95, 6, 0.14]],
            roll: [[0.25, 8, 0.1], [0.75, 0, 0.1], [3.95, -10, 0.14], [4.5, 0, 0.1]], stretch: [[0.75, 0.05, 0.15], [1.28, 0, 0.15], [3.4, 0.05, 0.2], [4.6, 0, 0.2], [7.3, 0.05, 0.2], [8.6, 0.02, 0.2]],
            crouch: [[3.6, 0.07, 0.5], [4.45, 0, 0.25]], side: [[3.5, 0.02, 0.3], [4.4, 0, 0.2], [7.6, 0.02, 0.3], [8.4, 0, 0.3]], fluff: [[3.5, 0.35, 0.3], [4.3, 0, 0.4], [7.5, 0.4, 0.35], [8.4, 0.1, 0.5]],
        },
        flicks: [[0.27, 'blink', 1, 0.16], [1.06, 'blink', 1, 0.14], [3.46, 'blink', 1, 0.16], [3.96, 'blink', 1, 0.16], [4.7, 'blink', 1, 0.15], [7.36, 'blink', 1, 0.16], [7.96, 'blink', 1, 0.16], [9.0, 'blink', 1, 0.16], [3.3, 'fold', -0.12, 0.28], [3.75, 'fold', -0.08, 0.22], [7.2, 'fold', -0.13, 0.28], [7.65, 'fold', -0.08, 0.22], [3.4, 'cock', 9, 0.35], [7.3, 'cock', 9, 0.35]],
    },
    // The eagle after a mouse (courses.js's mouse_dodge): the same stoop, its feet thrown out at where the mouse is, and it is not there; it pulls up, comes down beyond and looks round for it.
    eagle_hunt: {
        time: 13, show: 12, clear: 0.2, gravity: 9.81, breath: 0.45, heave: 1.4, tailHz: 2.6, tailGive: 0.4, fans: 5,
        perches: [{ at: [6.2, -17], round: 0.032, lean: -50, sag: 0.05, hz: 1.7 }, { at: [0, 9.5], lean: -30 }],
        flights: [{ go: 2.2, sink: 0.36, push: 0.17, air: 4.6, catch: 0.6, dip: -10, leap: [1.6, 66], land: [-0.5, 1.1], reach: 42, lift: [-0.6, 0.4], brake: [0.45, -0.6], after: 0.28, fold: [0.5, 0.75], down: 0.75, glides: [[0.5, 2.7]], stoop: [0.7, 2.2, 0.34], early: 1.7, late: 0.5, deep: 0.5, most: 60, raise: 30,
            via: { at: 2.75, take: [0.0, 0], reach: 40, going: [-0.1, 7.2], pull: [0.75, -0.3], load: 0, down: 0.8, carry: 10 } }],
        fly: EAGLE,
        moves: {
            yaw: [[0.3, 28, 0.16], [1.0, -10, 0.18], [1.5, 0, 0.14], [7.9, 62, 0.16], [8.7, -58, 0.22], [9.5, -96, 0.14], [10.6, -84, 0.12], [11.5, -20, 0.2]], pitch: [[0.3, 16, 0.16], [1.0, 26, 0.18], [1.5, 34, 0.14], [3.3, 36, 0.4], [4.4, 30, 0.35], [5.1, 46, 0.2], [5.7, 20, 0.25], [6.8, 4, 0.3], [7.9, 12, 0.16], [8.7, 14, 0.2], [9.5, 8, 0.14]], roll: [[0.3, 6, 0.16], [1.0, 0, 0.16], [9.5, 9, 0.14], [10.6, -5, 0.12], [11.5, 0, 0.2]], crouch: [[1.5, 0.02, 0.35]], fluff: [[0.4, 0.6, 0.4], [1.3, 0, 0.5], [9.9, 0.7, 0.4], [11.2, 0, 0.5]],
        },
        flicks: [[0.32, 'blink', 1, 0.16], [1.02, 'blink', 1, 0.16], [7.92, 'blink', 1, 0.16], [8.72, 'blink', 1, 0.16], [10.6, 'blink', 1, 0.16], [0.5, 'fold', -0.1, 0.5], [0.7, 'cock', 8, 0.5], [9.8, 'fold', -0.12, 0.5], [10.0, 'cock', 8, 0.5]],
    },
    // A golden eagle, its own size: a heavy leap, deep slow beats, a long glide that sweeps up to the branch, its feet thrown ahead; off it again with a drop.
    eagle: {
        time: 17, clear: 0.24, gravity: 9.81, breath: 0.45, heave: 1.4, tailHz: 2.6, tailGive: 0.4, fans: 5,
        perches: [{ at: [0, -15], lean: -30 }, { at: [2.6, 0], round: 0.032, lean: -50, sag: 0.05, hz: 1.7 }, { at: [0, 15], lean: -30 }],
        flights: [
            { go: 1.9, sink: 0.34, push: 0.17, air: 3.0, catch: 0.6, dip: -10, leap: [1.9, 35], land: [0.3, 1.15], reach: 42, lift: [0.1, 0.45], brake: [0.1, -0.6], after: 0.28, fold: [0.55, 0.75], down: 0.75, glides: [[1.35, 2.35]], early: 1.7, late: 0.5, deep: 0.5, most: 66 },
            { go: 9.6, sink: 0.36, push: 0.17, air: 3.1, catch: 0.6, dip: -8, leap: [1.5, 60], land: [-0.45, 1.2], reach: 40, lift: [-0.55, 0.35], brake: [0.35, -0.55], after: 0.25, fold: [0.5, 0.75], down: 0.8, glides: [[1.0, 2.3]], early: 1.7, late: 0.5, deep: 0.5, most: 64 },
        ],
        fly: EAGLE,
        moves: {
            yaw: [[0.35, 30, 0.16], [1.1, -14, 0.18], [1.6, 0, 0.14], [6.9, -36, 0.17], [7.7, 32, 0.2], [8.7, 6, 0.16], [9.3, 0, 0.12], [14.6, 34, 0.17], [15.4, -28, 0.2], [16.3, 5, 0.16]],
            pitch: [[0.35, 2, 0.16], [1.1, -6, 0.18], [1.6, -10, 0.14], [2.6, 2, 0.5], [4.6, -4, 0.4], [5.6, 4, 0.3], [6.9, 4, 0.17], [7.7, 18, 0.2], [8.7, 24, 0.16], [10.2, 14, 0.5], [12.4, 8, 0.4], [13.4, 4, 0.3], [15.4, 8, 0.2]],
            roll: [[7.7, 7, 0.2], [8.7, 0, 0.16], [15.4, -6, 0.2], [16.3, 0, 0.16]], side: [[7.0, 0.012, 0.4], [8.6, -0.006, 0.4], [9.4, 0, 0.2], [14.8, 0.012, 0.4], [16.0, 0, 0.4]], fluff: [[7.2, 1, 0.5], [8.6, 0.1, 0.7], [9.4, 0, 0.3], [14.9, 1, 0.5], [16.1, 0.1, 0.6]], crouch: [[8.7, 0.02, 0.35]],
        },
        flicks: [[0.37, 'blink', 1, 0.16], [1.12, 'blink', 1, 0.16], [6.92, 'blink', 1, 0.16], [7.72, 'blink', 1, 0.16], [8.72, 'blink', 1, 0.16], [12.4, 'blink', 1, 0.16], [14.62, 'blink', 1, 0.16], [15.42, 'blink', 1, 0.16], [7.1, 'fold', -0.12, 0.5], [7.85, 'fold', -0.08, 0.4], [14.5, 'fold', -0.12, 0.5], [7.3, 'cock', 8, 0.5], [14.7, 'cock', 8, 0.5]],
    },
};
