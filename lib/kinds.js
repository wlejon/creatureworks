// kinds.js — every creature the library can put in a world, and what it is: what it goes on,
// its skins near and far, its size, its weight, and how it carries itself as it goes.
//   KINDS[name] -> { says, goes, skins: [[skin, out to (m, for its size as made)]...], high (m at its withers or top, as made), weight (0 a mouse .. 1 a hill), ground: its footfall's ground if the world says none, ... and for one on four legs what rig.js is told }

export const KINDS = {
    horse: {
        says: 'A horse, 1.6 m at its withers: it walks, trots and gallops where it is sent, grazes, looks about, pricks its ears and calls.',
        goes: 'four legs',
        skins: [['horse', 9], ['horse_mid', 30], ['horse_far', Infinity]],
        high: 1.6, weight: 0.5,
        // (A stride's length for a deer's is 1; its neck's carriage standing and grazing, by bone from its root to its head; its gallop.)
        stride: 1.35,
        neck: { up: [0.1, 0.04, 0.0, -0.1], down: [1.36, 0.25, 0.1, -0.95], drop: [-0.33, 0.17] },
        run: { back: 6, gyration: 0.7, reach: 1.8, nose: 0.45, pump: 0.3 },
        swish: [-0.08, 0.4, 0],
        // (m/s that each gait is well into: it trots from 1.6, gallops from 3.2.)
        speeds: { walk: 1.2, trot: 2.6, gallop: 6 },
    },
};

/** What each kind can be told, by name: for an agent, and for anyone who asks. */
export function described(name) {
    const k = KINDS[name];
    if (!k) throw new Error(`there is no creature "${name}" (there are: ${Object.keys(KINDS).join(', ')})`);
    return {
        name, says: k.says, goes: k.goes, high: k.high, weight: k.weight,
        skins: k.skins.map(([s]) => s),
        speeds: k.speeds,
        poses: ['graze', 'sway', 'alert', 'call'],
        does: ['go(speed, turn)', 'goTo(x, z, speed)', 'stop()', 'lookAt(x, y, z)', 'look(yaw, pitch)', 'pose(name, weight)', 'call()', 'place(x, z, yaw)'],
        tells: ['footfall { leg, at, speed }'],
    };
}
