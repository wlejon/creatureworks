// The keen's measures that more than one of its files goes by (m).
/** Where each limb is jointed, on its left, as it stands; where its rudder hangs from its tail. */
export const SHOULDER = [0.092, 0.412, 0.080], ELBOW = [0.345, 0.625, 0.020], ANKLE = [0.690, 0.095, 0.050], RUDDER = [0, 0.106, -0.990];
/** Its weight (kg); half as wide as it stands; how high the wind takes hold of its open sail. */
export const HEAVY = 16, HALF = ANKLE[0], TALL = 1.02;

// ── Its sail: thirteen spars in a row along its back ─────────────────────────
export const SPARS = 13, JOINTS = 15;
/** How long each is; how far each is laid back when the sail is open (rad); how much it curves back along itself. The first, which meets the wind, is the mast. */
const LONG = [1.36, 1.46, 1.45, 1.38, 1.28, 1.17, 1.07, 0.98, 0.91, 0.86, 0.82, 0.79, 0.74];
export const spars = Array.from({ length: SPARS }, (_, i) => { const u = i / (SPARS - 1); return { long: LONG[i], root: [0, 0.452 - 0.020 * u - 0.012 * u * u, 0.112 - 0.330 * u], open: -0.10 + 1.42 * u ** 0.92, bend: 0.62 - 0.30 * u, u }; });
/** How much sail there is, open (m2). */
export const SAIL = (() => { let s = 0; for (let i = 0; i + 1 < SPARS; i++) { const [a, b] = [spars[i], spars[i + 1]]; s += 0.5 * a.long * b.long * Math.sin(b.open - a.open) + 0.5 * 0.0275 * (a.long + b.long) * 0.5; } return s; })();
/** What streams from it: from the ends of some spars, and from behind each eye. [spar or side, how long] */
export const STREAMERS = [{ spar: 1, long: 0.42 }, { spar: 4, long: 0.36 }, { spar: 7, long: 0.30 }, { spar: 10, long: 0.24 }, { brow: 1, long: 0.36 }, { brow: -1, long: 0.36 }];
