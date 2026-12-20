// Poses, by bone: [x, y, z] radians over how it is built. +x turns a bone's top forward, so what
// hangs from it (a leg) swings back and what runs ahead of it (a neck) goes down.
// A hind's legs: 0 left hind, 1 left fore, 2 right hind, 3 right fore; .0 hip or shoulder, .1
// stifle or elbow, .2 hock or knee, .3 the foot.
// Each creature's `poses`: { pose: { bone: [x, y, z] } }.
import { having } from "../lib/creatures.js";
export const POSES = having('poses');
