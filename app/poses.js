// Poses, by bone: [x, y, z] radians over how it is built. +x turns a bone's top forward, so what
// hangs from it (a leg) swings back and what runs ahead of it (a neck) goes down.
// A hind's legs: 0 left hind, 1 left fore, 2 right hind, 3 right fore; .0 hip or shoulder, .1
// stifle or elbow, .2 hock or knee, .3 the foot.
const r = (x) => [x, 0, 0];
export const POSES = {
    elephant: { stand: {} }, horse: { stand: {} }, fawn: { stand: {} }, mouse: { stand: {} }, glider: { stand: {} }, grazer: { stand: {} }, breaker: { stand: {} }, dragon: { stand: {} }, sprite: { stand: {} }, drifter: { stand: {} }, lume: { stand: {} }, shag: { stand: {} }, pendle: { stand: {} }, giant: { stand: {} }, reef: { stand: {} }, twain: { stand: {} }, bloom: { stand: {} }, warden: { stand: {} },scold: { stand: {} },hunter: { stand: {} }, shoal: { stand: {} }, croon: { stand: {} }, stilt: { stand: {} }, cairn: { stand: {} }, stiltling: { stand: {} }, shear: { stand: {} },
    hind: {
        stand: {},
        // All four feet under it, its back round, its neck low and out.
        gather: {
            air: 0.22, pelvis: r(-0.42), loin: r(0.42), chest: r(0.42), neck0: r(0.25), neck1: r(0.05), neck2: r(0), head: r(-0.55), tail: r(0.5),
            'leg0.0': r(-0.55), 'leg0.1': r(0.25), 'leg0.2': r(-0.25), 'leg0.3': r(0.5), 'leg2.0': r(-0.3), 'leg2.1': r(0.35), 'leg2.2': r(-0.3), 'leg2.3': r(0.6),
            'leg1.0': r(0.35), 'leg1.1': r(-0.25), 'leg1.2': r(0.9), 'leg1.3': r(0.5), 'leg3.0': r(0.1), 'leg3.1': r(-0.35), 'leg3.2': r(1.2), 'leg3.3': r(0.5),
        },
        // Flung out long, its back hollow.
        extend: {
            air: 0.3, pelvis: r(0.22), loin: r(-0.2), chest: r(-0.2), neck0: r(0.45), neck1: r(0.1), neck2: r(0), head: r(-0.5), tail: r(0.9),
            'leg0.0': r(0.75), 'leg0.1': r(-0.45), 'leg0.2': r(0.5), 'leg0.3': r(0.7), 'leg2.0': r(0.55), 'leg2.1': r(-0.35), 'leg2.2': r(0.4), 'leg2.3': r(0.8),
            'leg1.0': r(-0.75), 'leg1.1': r(-0.4), 'leg1.2': r(0.1), 'leg1.3': r(0.1), 'leg3.0': r(-0.5), 'leg3.1': r(-0.55), 'leg3.2': r(0.6), 'leg3.3': r(0.3),
        },
    },
    strange: {
        stand: {},
        // One long arm flung ahead, its weight on the other, its one leg driving out behind.
        reach: {
            pelvis: r(0.15), chest: [-0.1, 0.12, 0.1], neck: r(-0.35), head: r(0.1), tail: r(-0.25),
            'arm+': [-0.35, 0, 0.1], 'fore+': r(-0.75), 'wrist+': r(0.75), 'hand+': r(0.6), 'arm-': r(0.2), 'fore-': r(0.3), 'wrist-': r(-0.15),
            thigh: r(0.65), shin: r(-0.35), foot: r(0.35), toes: r(0.8), 'small+': r(-0.4), 'small-': r(0.2),
        },
        // Reared, both arms up, its neck curled over.
        rear: {
            pelvis: r(-0.55), chest: r(-0.45), neck: r(0.55), head: r(0.5), tail: r(0.5),
            'arm+': [-0.3, 0, 0.35], 'fore+': r(-1.5), 'wrist+': r(0.9), 'hand+': r(0.7), 'arm-': [-0.2, 0, -0.3], 'fore-': r(-1.1), 'wrist-': r(1.1), 'hand-': r(0.7),
            thigh: r(0.6), shin: r(0.15), foot: r(0.0), toes: r(-0.2), 'small+': r(-0.7), 'small-': r(-0.5),
        },
    },
};
