// Thousands of wings, each as fast as its bird goes (sound/things.js), from as far off as they are seen (creature.jsonc's `size`).
import { FLOCKS } from "../../motion/flock.js";
import { flocking } from "../../sound/things.js";
export const VOICES = Object.fromEntries(Object.keys(FLOCKS).map((name) => [name, () => flocking(name, 42)]));
