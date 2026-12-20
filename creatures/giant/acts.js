// What the giant does on its own two feet: its walk, for gait.js. (Its uprights, what it does with its hands, are in acts/uprights.js.)
// Legs: 0 its left, 1 its right.
const bend = (body) => body.legs.forEach((l) => { l.bend ??= [-1, 1.05]; l.hold ??= [-1, 0.9]; });
export const SPECS = {
    // A long slow walk, each foot down well over half the time; its hips swing over the foot it stands on, and its shoulders the other way.
    giant_walk: {
        prepare: bend, time: 1.3, speed: 1.2, weight: 0, vault: 0.03, rock: 0, crouch: 0.03, sway: [0, [0.05, 0.3]], gaze: { neck: ['neck0'], level: 0.6, hold: [0.3, 0] },
        legs: [{ on: 0, duty: 0.62, ahead: 0.1, lift: 0.09, out: 0, follow: 0.85, peak: 0.4, toe: [-0.1, 0.06, 0.6, 1.1] }, { on: 0.5, duty: 0.62, ahead: 0.1, lift: 0.09, out: 0, follow: 0.85, peak: 0.4, toe: [-0.1, 0.06, 0.6, 1.1] }],
        turn: {
            pelvis: [[0, [0.02, 0.25, 2]], [0, [0.1, 0]], [0, [0.06, 0]]], loin: [[0], [0, [-0.05, 0]], [0, [-0.04, 0]]], chest: [[0.02], [0, [-0.08, 0]], [0, [-0.03, 0]]],
            neck0: [[0], [0, [0.04, 0]]], 'arm+': [[0, [0.25, 0.5]]], 'arm-': [[0, [0.25, 0]]], 'fore+': [[-0.2, [0.12, 0.45]]], 'fore-': [[-0.2, [0.12, 0.95]]],
        },
    },
};
