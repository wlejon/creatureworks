// How each animal goes: the settings gait.js makes its motion from. Legs in the body's order.
// A hoofed one's legs: 0 left hind, 1 left fore, 2 right hind, 3 right fore.
// turn: [about its left (+ turns its top forward: what is ahead of it goes down), about its up, about its front].
const four = (hind, fore, [lh, lf, rh, rf]) => [{ ...hind, on: lh }, { ...fore, on: lf }, { ...hind, on: rh }, { ...fore, on: rf }];
const bend = (body) => body.legs.forEach((l) => { l.bend ??= l.fore ? [-0.75, 1.1] : [1, -1.05]; l.hold ??= l.fore ? [-1, 0.25] : [1, -0.9]; });
/** A chain of bones (a trunk, a tail) that swings after what carries it: each bone's turn a little later than the last's, and more.
 * [mean, size about x, when; size about z (side to side), when], a joint's `late` of a cycle and `grow`. */
const chain = (name, n, { hang = 0, nod = 0, at = 0, waves = 2, sway = 0, side = 0, late = 0.05, grow = 1.15, yaw = 0 }) => Object.fromEntries(Array.from({ length: n }, (_, i) => {
    const g = grow ** i, u = (w) => (w + late * i) % 1;
    return [`${name}${i}`, [[typeof hang === 'number' ? hang : hang[i], [nod * g, u(at), waves]], [0, [yaw * g, u(side)]], [0, [sway * g, u(side)]]]];
}));
const tail = (n, o) => { const c = chain('tail', n, o); c.tail = c.tail0; delete c.tail0; return c; };
const ELEPHANT = 1 / 2.3, MOUSE = 1 / 0.06;   // how many of its model's metres a true one is
export const SPECS = {
    // Never off the ground: a hind foot, then the fore of its side, each rolling flat onto its pad. 4.5 km/h.
    elephant_walk: {
        prepare: (body) => body.legs.forEach((l) => { l.bend ??= l.fore ? [-0.65, 1.25] : [1, -0.75]; l.hold ??= l.fore ? [-1, 0.5] : [1, -0.7]; }),
        time: 1.75, speed: 1.15 * ELEPHANT, gravity: 9.81 * ELEPHANT, weight: 0, vault: 0.009, rock: 0, crouch: 0.003, give: 0.016, gaze: { neck: ['neck0'], level: 0.4, hold: [0, 0] },
        legs: four({ duty: 0.69, ahead: 0.27, lift: 0.085, out: -0.035, follow: 0.9, early: 0.6, peak: 0.45, toe: [-0.06, 0, 0.42, 0.7], share: 0.22 }, { duty: 0.67, ahead: 0.29, lift: 0.1, out: -0.03, slide: 0.05, follow: 0.9, early: 0.6, peak: 0.42, toe: [-0.08, 0, 0.4, 0.95], share: 0.28 }, [0, 0.21, 0.5, 0.71]),
        plan: { pairs: [{ legs: [0, 2], lag: [0.45, 0.5] }, { legs: [1, 3], lag: [0.45, 0.5] }] },
        turn: {
            pelvis: [[0, [0.008, 0.3, 2]], [0, [0.035, 0]], [0, [0.03, 0.34]]], loin: [[0], [0, [-0.035, 0]], [0, [-0.02, 0.34]]], chest: [[0], [0, [-0.03, 0.2]], [0, [-0.025, 0.55]]],
            neck0: [[0, [0.025, 0.1, 2]], [0, [0.025, 0.22]], [0, [0.015, 0.55]]], head: [[0.02, [0.03, 0.14, 2]], [0, [0.02, 0.25]], [0, [0.01, 0.6]]],
            ...chain('trunk', 7, { hang: [0.06, 0.02, 0, -0.03, -0.08, -0.14, -0.2], nod: 0.022, at: 0.2, sway: 0.045, side: 0.3, late: 0.045, grow: 1.12 }),
            ...tail(3, { hang: 0.04, sway: 0.1, side: 0.4, late: 0.08, grow: 1.3 }),
            'ear+': [[0], [-0.3, [0.08, 0.3]]], 'ear-': [[0], [0.3, [0.08, 0.36]]],
        },
    },
    // The glider: a bear's walk, low and swaggering, each fore foot turned in as it swings; its shoulders roll, its head hangs and swings, its tail drags after.
    glider_walk: {
        prepare: (body) => body.legs.forEach((l) => { l.bend ??= l.fore ? [-0.85, 1.1] : [1, -1]; l.hold ??= l.fore ? [-1, 0.55] : [1, -0.8]; }),
        time: 1.3, speed: 0.95, weight: 0, vault: 0.014, rock: 0, crouch: 0.035, give: 0.012, gaze: { neck: ['neck0', 'neck1'], level: 0.55, hold: [0.1, 0] },
        legs: four({ duty: 0.66, ahead: 0.3, lift: 0.09, out: -0.05, follow: 0.85, peak: 0.42 }, { duty: 0.64, ahead: 0.28, lift: 0.13, out: -0.06, slide: 0.06, follow: 0.9, peak: 0.38 }, [0, 0.22, 0.5, 0.72]),
        plan: { pairs: [{ legs: [0, 2], lag: [0.45, 0.5] }, { legs: [1, 3], lag: [0.45, 0.5] }] },
        turn: {
            pelvis: [[0, [0.012, 0.3, 2]], [0, [0.07, 0]], [0, [0.055, 0.3]]], loin: [[0], [0, [-0.07, 0]], [0, [-0.03, 0.3]]], chest: [[0], [0, [-0.05, 0.2]], [0, [-0.06, 0.53]]],
            neck0: [[0.12, [0.04, 0.1, 2]], [0, [0.05, 0.25]], [0, [0.03, 0.55]]], neck1: [[0.06, [0.02, 0.12, 2]], [0, [0.04, 0.3]]], head: [[0.02, [0.03, 0.16, 2]], [0, [0.03, 0.34]], [0, [0.02, 0.6]]],
            ...tail(4, { hang: 0.05, nod: 0.02, sway: 0.03, yaw: 0.09, side: 0.1, late: 0.07, grow: 1.2 }),
        },
    },
    // The great dragon, twenty metres long (built a quarter of its size): slow and vast, each foot set down and leaned on, its head carried still on a swaying neck, its tail a long wave after it.
    dragon_walk: {
        prepare: (body) => body.legs.forEach((l) => { l.bend ??= l.fore ? [-0.8, 1.15] : [1, -1.05]; l.hold ??= l.fore ? [-1, 0.45] : [1, -0.8]; }),
        time: 2.2, speed: 0.55, gravity: 9.81 / 4, weight: 0, vault: 0.014, rock: 0, crouch: 0.03, give: 0.016, gaze: { neck: ['neck0', 'neck1', 'neck2', 'neck3'], level: 0.7, hold: [0.6, 0] },
        legs: four({ duty: 0.67, ahead: 0.5, lift: 0.13, out: -0.07, follow: 0.85, peak: 0.42 }, { duty: 0.65, ahead: 0.3, lift: 0.16, out: -0.07, slide: 0.06, follow: 0.9, peak: 0.38 }, [0, 0.22, 0.5, 0.72]),
        plan: { pairs: [{ legs: [0, 2], lag: [0.45, 0.5] }, { legs: [1, 3], lag: [0.45, 0.5] }] },
        turn: {
            pelvis: [[0, [0.012, 0.3, 2]], [0, [0.065, 0]], [0, [0.05, 0.3]]], loin: [[0], [0, [-0.065, 0]], [0, [-0.03, 0.3]]], chest: [[0], [0, [-0.05, 0.2]], [0, [-0.055, 0.53]]],
            neck0: [[0.05, [0.01, 0.1, 2]], [0, [0.05, 0.25]], [0, [0.02, 0.55]]], neck1: [[0.02, [0.008, 0.14, 2]], [0, [0.05, 0.31]]], neck2: [[0, [0.01, 0.18, 2]], [0, [-0.03, 0.37]]], neck3: [[0, [0.012, 0.2, 2]], [0, [-0.05, 0.42]]], head: [[0.04, [0.02, 0.22, 2]], [0, [-0.03, 0.46]], [0, [0.02, 0.6]]],
            ...tail(6, { hang: [0.02, 0.01, 0, 0, -0.02, -0.03], nod: 0.012, sway: 0.015, yaw: 0.08, side: 0.1, late: 0.085, grow: 1.14 }),
        },
    },
    // The small one, as long as a hand (built some thirty times its size): a quick light patter, its back swinging from side to side, its head held still on its thin neck.
    sprite_walk: {
        prepare: (body) => body.legs.forEach((l) => { l.bend ??= l.fore ? [-0.9, 1.1] : [1, -1.05]; l.hold ??= l.fore ? [-1, 0.5] : [1, -0.8]; }),
        time: 0.2, speed: 4.1, gravity: 9.81 * 29, weight: 0.25, vault: 0.01, gyration: 0.5, rock: 0.1, crouch: 0.04, give: 0.012, gaze: { neck: ['neck0', 'neck1', 'neck2'], level: 0.85, hold: [0.6, 0] },
        legs: four({ duty: 0.56, ahead: 0.36, lift: 0.1, out: 0.02, follow: 0.8, peak: 0.5 }, { duty: 0.55, ahead: 0.21, lift: 0.1, out: 0.02, slide: 0.04, follow: 0.85, peak: 0.38 }, [0, 0.42, 0.5, 0.92]),
        plan: { pairs: [{ legs: [0, 2], lag: [0.45, 0.5] }, { legs: [1, 3], lag: [0.45, 0.5] }] },
        turn: {
            pelvis: [[0, [0.01, 0.3, 2]], [0, [0.13, 0]], [0, [0.04, 0.28]]], loin: [[0], [0, [-0.13, 0]], [0, [-0.02, 0.28]]], chest: [[0], [0, [-0.11, 0.04]], [0, [-0.03, 0.4]]],
            neck0: [[0, [0.015, 0.1, 2]], [0, [0.05, 0.1]]], neck1: [[0.04, [0.015, 0.14, 2]], [0, [0.04, 0.16]]], neck2: [[0.04], [0, [0.02, 0.2]]], head: [[-0.04, [0.015, 0.2, 2]], [0, [0.015, 0.25]]],
            'ear+': [[0, [0.09, 0.2, 2]], [-0.03, [0.06, 0.2]]], 'ear-': [[0, [0.09, 0.26, 2]], [0.03, [0.06, 0.6]]],
            ...tail(7, { hang: [0.01, 0, 0, 0, 0, 0, 0], nod: 0.012, sway: 0.01, yaw: 0.12, side: 0.5, late: 0.1, grow: 1.06 }),
        },
    },
    // The breaker, six metres at the shoulder (built at a third of that): it goes on its palms, its shoulders heaving over each arm as that takes its weight, its shield swinging slowly low before it.
    breaker_walk: {
        prepare: (body) => body.legs.forEach((l) => { l.bend ??= l.fore ? [-0.7, 1.2] : [1, -0.9]; l.hold ??= l.fore ? [-1, 0.5] : [1, -0.7]; }),
        time: 1.95, speed: 0.6, gravity: 9.81 / 3.4, weight: 0, vault: 0.016, rock: 0, crouch: 0.05, give: 0.02, gaze: { neck: ['neck0', 'neck1'], level: 0.35, hold: [0, 0] },
        legs: four({ duty: 0.68, ahead: 0.24, lift: 0.1, out: -0.04, follow: 0.85, early: 0.6, peak: 0.42, share: 0.21 }, { duty: 0.66, ahead: 0.27, lift: 0.14, out: -0.05, slide: 0.07, follow: 0.9, early: 0.6, peak: 0.4, share: 0.29 }, [0, 0.22, 0.5, 0.72]),
        plan: { pairs: [{ legs: [0, 2], lag: [0.45, 0.5] }, { legs: [1, 3], lag: [0.45, 0.5] }] },
        turn: {
            pelvis: [[0, [0.012, 0.3, 2]], [0, [0.05, 0]], [0, [0.05, 0.3]]], loin: [[0], [0, [-0.05, 0]], [0, [-0.04, 0.32]]], chest: [[0], [0, [-0.07, 0.2]], [0, [-0.09, 0.54]]],
            neck0: [[0.02, [0.03, 0.1, 2]], [0, [0.06, 0.25]], [0, [0.04, 0.55]]], neck1: [[0, [0.02, 0.13, 2]], [0, [0.05, 0.3]]], head: [[0, [0.03, 0.18, 2]], [0, [0.04, 0.35]], [0, [0.03, 0.6]]],
            ...tail(4, { hang: 0.02, nod: 0.02, sway: 0.05, yaw: 0.12, side: 0.1, late: 0.1, grow: 1.25 }),
        },
    },
    // The hunter: a long loose walk, its head low and level before it, its shoulders rolling over its fores, its tail swung slowly after its hips.
    hunter_walk: {
        prepare: (body) => body.legs.forEach((l) => { l.bend ??= l.fore ? [-0.8, 1.15] : [1, -1.05]; l.hold ??= l.fore ? [-1, 0.35] : [1, -0.9]; }),
        time: 0.94, speed: 1.15, weight: 0, vault: 0.011, rock: 0, crouch: 0.045, give: 0.013, gaze: { neck: ['neck0', 'neck1', 'neck2'], level: 0.6, hold: [0.2, 0] },
        legs: four({ duty: 0.63, ahead: 0.3, lift: 0.085, out: -0.035, follow: 0.85, peak: 0.4 }, { duty: 0.61, ahead: 0.23, lift: 0.12, out: -0.04, slide: 0.07, follow: 0.85, peak: 0.36 }, [0, 0.23, 0.5, 0.73]),
        plan: { pairs: [{ legs: [0, 2], lag: [0.45, 0.5] }, { legs: [1, 3], lag: [0.45, 0.5] }] },
        turn: {
            pelvis: [[0, [0.014, 0.3, 2]], [0, [0.065, 0]], [0, [0.05, 0.28]]], loin: [[0], [0, [-0.06, 0]], [0, [-0.03, 0.28]]], chest: [[0], [0, [-0.045, 0.22]], [0, [-0.05, 0.54]]],
            neck0: [[0.16, [0.045, 0.08, 2]], [0, [0.04, 0.24]], [0, [0.025, 0.55]]], neck1: [[-0.02, [0.02, 0.1, 2]], [0, [0.025, 0.28]]], neck2: [[-0.06]], head: [[-0.04, [0.03, 0.14, 2]], [0, [0.02, 0.32]]],
            'ear+': [[0], [-0.1, [0.06, 0.2]]], 'ear-': [[0], [0.1, [0.06, 0.55]]],
            ...tail(6, { hang: [0.02, 0, 0, 0, 0, 0], nod: 0.012, sway: 0.015, yaw: 0.07, side: 0.1, late: 0.07, grow: 1.12 }),
        },
    },
    // Flat out: twice off the ground a stride, its back a bow drawn and let go, its tail held out against it. 38 km/h.
    hunter_run: {
        prepare: (body) => body.legs.forEach((l) => { l.bend ??= l.fore ? [-0.8, 1.15] : [1, -1.05]; l.hold ??= l.fore ? [-1, 0.35] : [1, -0.9]; }),
        time: 0.36, speed: 10.5, gyration: 0.42, rock: 0.6, give: 0.018, crouch: 0.05, gaze: { neck: ['neck0', 'neck1', 'neck2'], level: 0.6, hold: [0.45, 0.15], stiff: 0.03 },
        legs: four({ duty: 0.18, ahead: 0.36, lift: 0.22, out: 0.125, share: 0.23, follow: 0.7, peak: 0.42 }, { duty: 0.15, ahead: 0.265, lift: 0.26, out: -0.046, share: 0.27, slide: 0.09, peak: 0.38 }, [0, 0.58, 0.1, 0.48]),
        plan: { pairs: [{ legs: [0, 2], lag: [0.06, 0.2] }, { legs: [1, 3], lag: [0.06, 0.2] }] },
        turn: {
            pelvis: [[0, [-0.24, 0.93]], [0, [0.05, 0.05]], [0, [0.045, 0.1]]], loin: [[0, [0.21, 0.93]], [0, [-0.04, 0.08]], [0, [-0.03, 0.12]]], chest: [[0, [0.17, 0.93]], [0, [0.04, 0.55]], [0, [0.04, 0.52]]],
            neck0: [[0.12, [-0.03, 0.93]], [0, [-0.03, 0.6]]], neck1: [[-0.02]], neck2: [[-0.04]], head: [[-0.06, [0.02, 0.62]]],
            'ear+': [[0.05, [0.04, 0.1]], [0.12]], 'ear-': [[0.05, [0.04, 0.16]], [-0.12]],
            ...tail(6, { hang: [0.03, 0, 0, 0, 0, 0], nod: 0.06, at: 0.08, waves: 1, late: 0.08, grow: 1.02, yaw: 0.02, side: 0.2 }),
        },
    },
    // A bound at 5 km/h, eight a second: its hinds nearly together, flung past its fores; its back a spring.
    mouse_bound: {
        prepare: (body) => body.legs.forEach((l) => { l.bend ??= l.fore ? [-0.9, 1] : [1, -1.1]; l.hold ??= l.fore ? [-1, 0.8] : [1, -1.1]; }),
        time: 0.125, speed: 1.35 * MOUSE, gravity: 9.81 * MOUSE, gyration: 0.36, weight: 0.5, rock: 0.25, crouch: 0.06, give: 0.019, still: { tail: 0.9 }, gaze: { neck: ['neck0'], level: 0.7, hold: [0.2, 0], stiff: 0.15 },
        legs: four({ duty: 0.32, ahead: 0.12, lift: 0.15, out: 0.05, share: 0.24, follow: 1, peak: 0.42, toe: [-0.1, 0, 0.8, 1.2] }, { duty: 0.21, ahead: 0.12, lift: 0.15, out: -0.04, share: 0.26, slide: 0.08, peak: 0.4, toe: [-0.15, 0, 0.6, 1.1] }, [0, 0.46, 0.05, 0.55]),
        plan: { pairs: [{ legs: [0, 2], lag: [0.03, 0.12] }, { legs: [1, 3], lag: [0.06, 0.2] }] },
        turn: {
            pelvis: [[0, [-0.17, 0.95]], [0, [0.04, 0]], [0, [0.04, 0.05]]], loin: [[0.02, [0.11, 0.95]], [0, [-0.04, 0.03]], [0, [-0.02, 0.08]]], chest: [[0.02, [0.09, 0.97]], [0, [0.03, 0.55]], [0, [0.03, 0.52]]], neck0: [[0.05, [0.04, 0.97]]], head: [[0]],
            ...tail(7, { hang: [0.16, 0, -0.02, -0.02, -0.02, 0, 0], nod: 0.045, at: 0.1, waves: 1, late: 0.07, grow: 1.08, yaw: 0.03, side: 0.2 }),
            'ear+': [[-0.15, [0.1, 0.2]]], 'ear-': [[-0.15, [0.1, 0.24]]],
        },
    },
    // A trot, six a second, low: a hind with the fore across from it.
    mouse_trot: {
        prepare: (body) => body.legs.forEach((l) => { l.bend ??= l.fore ? [-0.9, 1] : [1, -1.1]; l.hold ??= l.fore ? [-1, 0.8] : [1, -1.1]; }),
        time: 0.16, speed: 0.36 * MOUSE, gravity: 9.81 * MOUSE, gyration: 0.36, rock: 0.5, crouch: 0.01, gaze: { neck: ['neck0'], level: 0.75, hold: [0.6, 0.2], stiff: 0.02 },
        legs: four({ duty: 0.5, ahead: 0.04, lift: 0.07, out: 0.02, share: 0.25, follow: 0.8, toe: [-0.05, 0, 0.6, 0.6] }, { duty: 0.48, ahead: 0.23, lift: 0.1, out: 0.02, share: 0.25, slide: 0.07, peak: 0.4, toe: [-0.1, 0, 0.5, 0.9] }, [0, 0.48, 0.5, 0.98]),
        plan: { pairs: [{ legs: [0, 2], lag: [0.45, 0.5] }, { legs: [1, 3], lag: [0.45, 0.5] }] },
        turn: {
            pelvis: [[0, [0.015, 0.2, 2]], [0, [0.11, 0.98]], [0, [0.04, 0.25]]], loin: [[0], [0, [-0.1, 0]], [0, [-0.03, 0.25]]], chest: [[0], [0, [-0.09, 0.02]], [0, [-0.02, 0.25]]], neck0: [[0.06], [0, [0.06, 0.02]]], head: [[0.04, [0.02, 0.1, 2]], [0, [0.04, 0.05]]],
            ...tail(7, { hang: [0.1, 0, 0, 0, 0, 0, 0], nod: 0.015, yaw: 0.11, side: 0.05, late: 0.09, grow: 1.04 }),
        },
    },
    // A horse. Four beats, each fore a quarter after the hind of its side; its neck nods down as each fore takes its weight. 6 km/h.
    horse_walk: {
        prepare: bend, time: 1.12, speed: 1.65, weight: 0, vault: 0.018, rock: 0, crouch: 0.037, gaze: { neck: ['neck0', 'neck1', 'neck2'], level: 0.55, hold: [0.1, 0] },
        legs: four({ duty: 0.61, ahead: 0.67, lift: 0.1, out: -0.015, follow: 0.9, toe: [-0.12, 0.08, 0.6, 1.15] }, { duty: 0.62, ahead: 0.61, lift: 0.13, out: -0.02, slide: 0.08, follow: 0.8, peak: 0.36 }, [0, 0.24, 0.5, 0.74]),
        plan: { pairs: [{ legs: [0, 2], lag: [0.45, 0.5] }, { legs: [1, 3], lag: [0.45, 0.5] }] },
        turn: {
            pelvis: [[0, [0.012, 0.3, 2]], [0, [0.05, 0]], [0, [0.04, 0.28]]], loin: [[0], [0, [-0.05, 0]], [0, [-0.025, 0.28]]], chest: [[0], [0, [-0.03, 0.22]], [0, [-0.03, 0.55]]],
            neck0: [[0.16, [0.046, 0.08, 2]], [0, [0.03, 0.22]], [0, [0.02, 0.55]]], neck2: [[0.02, [0.015, 0.1, 2]]], head: [[-0.1, [-0.035, 0.05, 2]]], ...tail(4, { hang: [0.05, 0, 0, 0], nod: 0.01, yaw: 0.07, side: 0.1, late: 0.07 }),
            'ear+': [[0.05, [0.04, 0.2]]], 'ear-': [[0.02, [0.05, 0.6]]],
        },
    },
    // Two beats, a hind with the fore across from it, and off the ground between. 13 km/h.
    horse_trot: {
        prepare: bend, time: 0.72, speed: 3.6, gyration: 0.6, rock: 0.4, give: 0.02, crouch: 0.025, gaze: { neck: ['neck0', 'neck1', 'neck2'], level: 0.7, hold: [0.75, 0.1], stiff: 0.03 },
        legs: four({ duty: 0.4, ahead: 0.61, lift: 0.17, out: -0.01, follow: 0.8, peak: 0.42 }, { duty: 0.39, ahead: 0.57, lift: 0.25, out: -0.015, slide: 0.08, follow: 0.8, peak: 0.38 }, [0, 0.5, 0.5, 0]),
        plan: { pairs: [{ legs: [0, 2], lag: [0.45, 0.55] }, { legs: [1, 3], lag: [0.45, 0.55] }] },
        turn: {
            pelvis: [[0, [0.02, 0.2, 2]], [0, [0.045, 0]], [0, [0.03, 0.2]]], loin: [[0], [0, [-0.045, 0]], [0, [-0.02, 0.2]]], chest: [[0], [0, [-0.02, 0.5]], [0, [-0.015, 0.7]]],
            neck0: [[-0.02, [0.02, 0.1, 2]]], neck2: [[0.04]], head: [[0.04, [-0.015, 0.1, 2]]], ...tail(4, { hang: [-0.5, 0.05, 0.1, 0.1], nod: 0.05, at: 0.1, yaw: 0.05, side: 0.1, late: 0.08 }),
            'ear+': [[-0.05, [0.03, 0.1, 2]]], 'ear-': [[0, [0.03, 0.15, 2]]],
        },
    },
    // Three beats: its left hind; then its right hind with its left fore; then its right fore, over which it rolls and leaves the ground. 21 km/h.
    horse_canter: {
        prepare: bend, time: 0.6, speed: 5.8, gyration: 0.6, rock: 0.6, give: 0.02, crouch: 0.035, gaze: { neck: ['neck0', 'neck1', 'neck2'], level: 0.65, hold: [0.5, 0.1], stiff: 0.03 },
        legs: four({ duty: 0.34, ahead: 0.66, lift: 0.2, out: 0.01, share: 0.23, follow: 0.75, peak: 0.42 }, { duty: 0.34, ahead: 0.66, lift: 0.28, out: -0.02, share: 0.27, slide: 0.08, peak: 0.38 }, [0, 0.24, 0.2, 0.46]),
        plan: { pairs: [{ legs: [0, 2], lag: [0.15, 0.3] }, { legs: [1, 3], lag: [0.15, 0.3] }] },
        turn: {
            pelvis: [[0, [-0.09, 0.95]], [0, [0.05, 0.05]], [0, [0.03, 0.1]]], loin: [[0.01, [0.06, 0.95]], [0, [-0.04, 0.08]]], chest: [[0.01, [0.04, 0.95]], [0, [0.03, 0.5]], [0, [0.025, 0.5]]],
            neck0: [[0.04, [-0.05, 0.9]], [0, [-0.02, 0.55]]], neck2: [[0.03]], head: [[0, [0.05, 0.6]]], ...tail(4, { hang: [-0.45, 0, 0.1, 0.1], nod: 0.1, at: 0.15, waves: 1, yaw: 0.03, late: 0.09 }),
            'ear+': [[0, [0.05, 0.1]]], 'ear-': [[0.04, [0.05, 0.16]]],
        },
    },
    // Flat out: its hinds one after the other, its fores one after the other, then all four gathered under it in the air. 50 km/h.
    horse_gallop: {
        prepare: bend, time: 0.44, speed: 14, gyration: 0.6, rock: 0.5, give: 0.02, crouch: 0.075, gaze: { neck: ['neck0', 'neck1', 'neck2'], level: 0.6, hold: [0.75, 0.1], stiff: 0.03 },
        legs: four({ duty: 0.2, ahead: 0.68, lift: 0.32, out: 0.03, share: 0.22, follow: 0.7, peak: 0.42 }, { duty: 0.19, ahead: 0.68, lift: 0.4, out: -0.03, share: 0.28, slide: 0.08, peak: 0.38 }, [0, 0.32, 0.13, 0.49]),
        plan: { pairs: [{ legs: [0, 2], lag: [0.08, 0.22] }, { legs: [1, 3], lag: [0.08, 0.25] }] },
        turn: {
            pelvis: [[0.02, [-0.15, 0.93]], [0, [0.05, 0.05]], [0, [0.03, 0.1]]], loin: [[0.02, [0.11, 0.93]], [0, [-0.04, 0.08]]], chest: [[0.02, [0.07, 0.93]], [0, [0.035, 0.45]], [0, [0.03, 0.45]]],
            neck0: [[0.34, [-0.06, 0.9]], [0, [-0.02, 0.5]]], neck1: [[0.06]], neck2: [[0.02]], head: [[-0.34, [0.04, 0.6]]], ...tail(4, { hang: [-0.75, 0.05, 0.1, 0.1], nod: 0.09, at: 0.15, waves: 1, yaw: 0.03, late: 0.1 }),
            'ear+': [[0.5, [0.04, 0.1]]], 'ear-': [[0.5, [0.04, 0.16]]],
        },
    },
    // Hinds one after the other, a long flight, then the fores, a short flight gathered.
    hind_gallop: {
        prepare: bend, time: 0.42, speed: 9.5, gyration: 0.42, rock: 0.6, give: 0.018, crouch: 0.035, gaze: { neck: ['neck0', 'neck1', 'neck2'], level: 0.62, hold: [0.45, 0.15], stiff: 0.03 },
        legs: four({ duty: 0.22, ahead: 0.33, lift: 0.3, out: 0.045, share: 0.22, follow: 0.7, peak: 0.42 }, { duty: 0.21, ahead: 0.4, lift: 0.36, out: -0.035, share: 0.28, slide: 0.07, peak: 0.38 }, [0, 0.46, 0.11, 0.58]),
        plan: { pairs: [{ legs: [0, 2], lag: [0.08, 0.2] }, { legs: [1, 3], lag: [0.08, 0.2] }] },
        // (Round as it gathers, at about 0.9; long as it stretches, at about 0.4.)
        turn: {
            // (One hind leads, and one fore: its hips and shoulders swing and roll to them, its neck taking it back.)
            pelvis: [[0, [-0.2, 0.93]], [0, [0.06, 0.05]], [0, [0.05, 0.1]]], loin: [[0.02, [0.17, 0.93]], [0, [-0.05, 0.08]], [0, [-0.03, 0.12]]], chest: [[0.02, [0.15, 0.93]], [0, [0.045, 0.55]], [0, [0.045, 0.52]]],
            neck0: [[0.42, [-0.03, 0.93]], [0, [-0.03, 0.6]]], neck1: [[0.02]], neck2: [[0]], head: [[-0.42, [0.02, 0.62]]], tail: [[0.5, [0.15, 0.2]], [0, [0.06, 0.3]]],
            'ear+': [[-0.1, [0.05, 0.1]]], 'ear-': [[-0.06, [0.05, 0.16]]],
        },
    },
    // A foot at a time, each fore following the hind of its side.
    hind_walk: {
        prepare: bend, time: 1.05, speed: 1.1, weight: 0, vault: 0.014, rock: 0, crouch: 0.025, gaze: { neck: ['neck0', 'neck1', 'neck2'], level: 0.6, hold: [0.15, 0] },
        legs: four({ duty: 0.63, ahead: 0.36, lift: 0.1, out: -0.02, follow: 0.8 }, { duty: 0.61, ahead: 0.3, lift: 0.13, out: -0.03, slide: 0.08, follow: 0.8, peak: 0.36 }, [0, 0.24, 0.5, 0.74]),
        plan: { pairs: [{ legs: [0, 2], lag: [0.45, 0.5] }, { legs: [1, 3], lag: [0.45, 0.5] }] },
        turn: {
            pelvis: [[0, [0.012, 0.3, 2]], [0, [0.05, 0]], [0, [0.035, 0.28]]], loin: [[0], [0, [-0.05, 0]], [0, [-0.02, 0.28]]], chest: [[0], [0, [-0.03, 0.22]], [0, [-0.03, 0.55]]],
            neck0: [[0.12, [0.05, 0.08, 2]], [0, [0.03, 0.22]], [0, [0.02, 0.55]]], neck2: [[0, [0.02, 0.1, 2]]], head: [[-0.1, [-0.05, 0.05, 2]]], tail: [[0.1], [0, [0.1, 0.1]]],
        },
    },
    // The shoal: an unhurried all-day wading walk across soft tidal mud — high duty so three broad mud-shoes bear its weight,
    // each foot lifting cleanly out of the water film, its cantilevered neck nodding gently, its oar-tail swaying in counterbalance. 3.5 km/h.
    shoal_walk: {
        prepare: (body) => body.legs.forEach((l) => { l.bend ??= l.fore ? [-0.8, 1.15] : [1, -1.05]; l.hold ??= l.fore ? [-1, 0.4] : [1, -0.85]; }),
        time: 1.48, speed: 0.96, weight: 0, vault: 0.015, rock: 0, crouch: 0.035, give: 0.014, gaze: { neck: ['neck0', 'neck1', 'neck2'], level: 0.72, hold: [0.5, 0] },
        legs: four({ duty: 0.66, ahead: 0.42, lift: 0.125, out: 0.025, follow: 0.85, peak: 0.42, toe: [-0.08, 0.04, 0.52, 0.9] }, { duty: 0.64, ahead: 0.42, lift: 0.155, out: 0.025, slide: 0.07, follow: 0.85, peak: 0.38, toe: [-0.1, 0.04, 0.48, 0.95] }, [0, 0.24, 0.5, 0.74]),
        plan: { pairs: [{ legs: [0, 2], lag: [0.45, 0.5] }, { legs: [1, 3], lag: [0.45, 0.5] }] },
        turn: {
            pelvis: [[0, [0.012, 0.3, 2]], [0, [0.055, 0]], [0, [0.042, 0.28]]], loin: [[0], [0, [-0.055, 0]], [0, [-0.025, 0.28]]], chest: [[0], [0, [-0.04, 0.22]], [0, [-0.042, 0.54]]],
            neck0: [[0.06, [0.018, 0.08, 2]], [0, [0.03, 0.24]], [0, [0.018, 0.55]]], neck1: [[-0.02, [0.008, 0.12, 2]], [0, [0.022, 0.3]]], neck2: [[-0.02, [0.008, 0.16, 2]]], head: [[-0.02, [-0.018, 0.06, 2]], [0, [0.015, 0.34]]],
            ...tail(5, { hang: [0.03, 0.01, 0, -0.01, -0.02], nod: 0.014, sway: 0.02, yaw: 0.085, side: 0.12, late: 0.075, grow: 1.12 }),
        },
    },
    // The shear: a sure-footed, narrow-tracked alpine walk along a rock ledge — high duty so three crampon paws always hold rock,
    // crisp dry foot lifts, proud steady wind-watching head on its arched neck, slender rudder-tail counterbalancing. 3.6 km/h.
    shear_walk: {
        prepare: (body) => body.legs.forEach((l) => { l.bend ??= l.fore ? [-0.8, 1.12] : [1, -1.04]; l.hold ??= l.fore ? [-1, 0.4] : [1, -0.85]; }),
        time: 1.14, speed: 0.98, weight: 0, vault: 0.013, rock: 0, crouch: 0.032, give: 0.012, gaze: { neck: ['neck0', 'neck1', 'neck2'], level: 0.72, hold: [0.45, 0] },
        legs: four({ duty: 0.65, ahead: 0.34, lift: 0.105, out: -0.015, follow: 0.85, peak: 0.43, toe: [-0.08, 0.02, 0.46, 0.85] }, { duty: 0.63, ahead: 0.33, lift: 0.125, out: -0.018, slide: 0.05, follow: 0.85, peak: 0.39, toe: [-0.08, 0.02, 0.44, 0.88] }, [0, 0.24, 0.5, 0.74]),
        plan: { pairs: [{ legs: [0, 2], lag: [0.45, 0.5] }, { legs: [1, 3], lag: [0.45, 0.5] }] },
        turn: {
            pelvis: [[0, [0.012, 0.3, 2]], [0, [0.055, 0]], [0, [0.042, 0.28]]], loin: [[0], [0, [-0.055, 0]], [0, [-0.025, 0.28]]], chest: [[0], [0, [-0.042, 0.22]], [0, [-0.045, 0.54]]],
            neck0: [[0.04, [0.018, 0.08, 2]], [0, [0.032, 0.24]], [0, [0.018, 0.55]]], neck1: [[-0.02, [0.008, 0.12, 2]], [0, [0.02, 0.3]]], neck2: [[-0.02, [0.008, 0.16, 2]]], head: [[0.02, [-0.016, 0.06, 2]], [0, [0.014, 0.34]]],
            'ear+': [[0, [0.04, 0.2, 2]], [0, [0.04, 0.2]]], 'ear-': [[0, [0.04, 0.26, 2]], [0, [0.04, 0.6]]],
            ...tail(5, { hang: [0.03, 0.02, 0.01, 0, -0.01], nod: 0.014, sway: 0.022, yaw: 0.09, side: 0.12, late: 0.075, grow: 1.12 }),
        },
    },
};
