// What a red fox does: its gaits for gait.js (shown as strides).
import { bend, four, tail } from "../../acts/specs.js";
export const SPECS = {
    // Four beats, each foot set where the fore foot on its side was: about 3 km/h, unhurried, its brush held low.
    fox_walk: {
        prepare: bend, time: 0.56, speed: 0.75, weight: 0, vault: 0.006, rock: 0, crouch: 0.01, gaze: { neck: ['neck0', 'neck1'], level: 0.6, hold: [0.2, 0], stiff: 0.02 },
        legs: four({ duty: 0.62, ahead: 0.19, lift: 0.035, out: -0.006, follow: 0.85, toe: [-0.1, 0.06, 0.6, 1.1] }, { duty: 0.63, ahead: 0.18, lift: 0.045, out: -0.008, slide: 0.02, follow: 0.8, peak: 0.36 }, [0, 0.25, 0.5, 0.75]),
        plan: { pairs: [{ legs: [0, 2], lag: [0.45, 0.5] }, { legs: [1, 3], lag: [0.45, 0.5] }] },
        turn: {
            pelvis: [[0, [0.012, 0.3, 2]], [0, [0.04, 0]], [0, [0.03, 0.28]]], loin: [[0], [0, [-0.04, 0]], [0, [-0.02, 0.28]]], chest: [[0], [0, [-0.025, 0.22]], [0, [-0.02, 0.55]]],
            neck0: [[0.1, [0.03, 0.08, 2]]], neck1: [[0.02]], head: [[-0.05, [-0.02, 0.05, 2]]], ...tail(5, { hang: [-0.15, 0.04, 0.04, 0.03, 0.02], nod: 0.02, yaw: 0.05, side: 0.08, late: 0.08 }),
            'ear+': [[0.03, [0.03, 0.2]]], 'ear-': [[0.03, [0.03, 0.7]]],
        },
    },
    // Two beats, a hind with the fore across from it, its back level and its brush out straight behind: a fox's tireless trot, 9 km/h.
    fox_trot: {
        prepare: bend, time: 0.3, speed: 1.55, gyration: 0.5, rock: 0.3, give: 0.014, crouch: 0.008, gaze: { neck: ['neck0', 'neck1'], level: 0.75, hold: [0.7, 0.1], stiff: 0.02 },
        legs: four({ duty: 0.42, ahead: 0.15, lift: 0.04, out: -0.004, share: 0.2, follow: 0.9, peak: 0.42, toe: [-0.1, 0.06, 0.6, 1.1] }, { duty: 0.41, ahead: 0.14, lift: 0.05, out: -0.005, slide: 0.02, follow: 0.8, peak: 0.38 }, [0, 0.5, 0.5, 0]),
        plan: { pairs: [{ legs: [0, 2], lag: [0.45, 0.55] }, { legs: [1, 3], lag: [0.45, 0.55] }] },
        turn: {
            pelvis: [[0, [0.015, 0.2, 2]], [0, [0.035, 0]], [0, [0.02, 0.2]]], loin: [[0], [0, [-0.035, 0]], [0, [-0.015, 0.2]]], chest: [[0], [0, [-0.015, 0.5]], [0, [-0.01, 0.7]]],
            neck0: [[-0.02, [0.015, 0.1, 2]]], neck1: [[0.03]], head: [[0.03, [-0.012, 0.1, 2]]], ...tail(5, { hang: [-0.05, 0.02, 0.02, 0.01, 0], nod: 0.04, at: 0.1, yaw: 0.04, side: 0.06, late: 0.1 }),
            'ear+': [[-0.04, [0.02, 0.1, 2]]], 'ear-': [[-0.04, [0.02, 0.15, 2]]],
        },
    },
};
