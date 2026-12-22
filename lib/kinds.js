// kinds.js — what the library can put in a world, and what each is: what it goes on, its skins
// near and far, its size, its weight, and how it carries itself as it goes. That is the `game` of
// its creature.jsonc; a creature without one is not put in worlds by the library.
//   kindOf(name) -> { says, goes, skins: [[skin, out to (m, for its size as made)]...], high (m at its withers or top, as made), weight (0 a mouse .. 1 a hill), ground: its footfall's ground if the world says none, ... and for one on four legs what rig.js is told }, or null
//   kinds() -> the names of all of them (every creature.jsonc is read: for a list, not for each frame)
import { manifest, manifests } from "./creatures.js";
import { CRAWL_POSES } from "./crawl.js";

/** What creature `name` is to the library: the `game` of its creature.jsonc (only that file is read), or null. */
export function kindOf(name) {
    let m; try { m = manifest(name); } catch { return null; }
    return m.game ?? null;
}
/** The poses a kind can take, by what it goes on. */
export const posesOf = (kind) => ({ 'four legs': ['graze', 'sway', 'alert', 'call'], 'four legs out to its sides': CRAWL_POSES })[kind.goes] ?? [];
export const kinds =() => manifests().filter((m) => m.game).map((m) => m.name);

/** What each kind can be told, by name: for an agent, and for anyone who asks. */
export function described(name) {
    const k = kindOf(name);
    if (!k) throw new Error(`there is no creature "${name}" for a world (there are: ${kinds().join(', ')})`);
    return {
        name, says: k.says, goes: k.goes, high: k.high, weight: k.weight,
        skins: k.skins.map(([s]) => s),
        speeds: k.speeds,
        poses: posesOf(k),
        does: ['go(speed, turn)', 'goTo(x, z, speed)', 'stop()', 'lookAt(x, y, z)', 'look(yaw, pitch)', 'pose(name, weight)', ...(posesOf(k).includes('call') ? ['call()'] : []), 'place(x, z, yaw)'],
        tells: ['footfall { leg, at, speed }'],
    };
}
