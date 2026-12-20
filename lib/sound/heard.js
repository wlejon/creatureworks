// heard.js — how a creature is heard: its creature.jsonc's `sound`, laid down its family's tree (families.js),
// so one that says nothing of its feet, its wings or its weight is heard as its family is.
//   soundOf(name, ...over) -> { weight, feet, wings, hum, small, quiet, throat }    (over: an act's own, laid on last)
// A throat, its voice (sound/mouths.js sounds it from what its ribs, jaw and throat are told to do in an act):
//   f its pitch at rest (Hz); up how much that rises as it cries out; tract how small its head is (a deer's 0.8);
//   vowel; rough; breath; loud; air how much its breath is heard; echo; quaver how often its voice shakes in a
//   cry (a horse's neigh) and falls how far its pitch drops in one; snorts it sounds only with its jaw open;
//   hiss where its breath is heard (Hz), if not by its size.
import { names, manifest } from "../creatures.js";
import { resolved } from "../families.js";

/** What may come down (feet.foot) and what may beat (wings.kind). */
export const FEET = ['pad', 'hoof', 'claw', 'talon', 'bare', 'chitin'], WINGS = ['feather', 'skin', 'insect'];
const kept = new Map();
/** How creature `name` is heard, with `over` (an act's own) laid on it. One that has no folder is heard as any creature is. */
export function soundOf(name, ...over) {
    if (!over.length && kept.has(name)) return kept.get(name);
    const it = { ...resolved(manifestOr(name), 'sound', ...over) };
    // (Its feet weigh what it does, and are heard as loud as that, unless it says otherwise.)
    if (it.feet) it.feet = { weight: it.weight, loud: 0.3 + 0.7 * it.weight, soft: 1, ...it.feet };
    if (!over.length) kept.set(name, it);
    return it;
}
const manifestOr = (name) => { try { return manifest(name); } catch { return { name }; } };
/** Every creature's, by name (all read). */
export const sounds = () => Object.fromEntries(names().map((n) => [n, soundOf(n)]));
