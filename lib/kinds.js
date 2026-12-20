// kinds.js — every creature the library can put in a world, and what it is: what it goes on,
// its skins near and far, its size, its weight, and how it carries itself as it goes. That is
// the `game` of its creature.jsonc; a creature without one is not put in worlds by the library.
//   KINDS[name] -> { says, goes, skins: [[skin, out to (m, for its size as made)]...], high (m at its withers or top, as made), weight (0 a mouse .. 1 a hill), ground: its footfall's ground if the world says none, ... and for one on four legs what rig.js is told }
import { having } from "./creatures.js";

export const KINDS = having('game');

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
