// The bottom the octopus is on: sand in low ripples between two lumps of old reef, the one it sits on and the one with a hole in it. How high it is at any place, and which way it faces: asked by its arms (motion.js), by what is drawn (place.js) and by the judges.
import { smooth } from '../../bodies/vec.js';
import { mottle } from '../../bodies/noise.js';
/** Where it sits at first; where it stands before the hole; the hole: where, how wide, how deep. */
export const HOME = [-0.64, -0.02], STAND = [0.25, 0.09], HOLE = { at: [0.560, 0.070], r: 0.026, deep: 0.120 };
/** Each lump: where, how far it goes each way, how high, how flat its top (the share of it that is), its own number. */
const ROCKS = [[-0.80, -0.02, 0.360, 0.330, 0.088, 0.62, 3], [0.88, -0.12, 0.40, 0.36, 0.38, 0.12, 8], [0.590, 0.040, 0.195, 0.165, 0.142, 0.55, 17], [-0.32, -0.62, 0.22, 0.17, 0.12, 0.2, 14], [-1.45, -0.55, 0.36, 0.30, 0.26, 0.2, 21], [0.12, 0.62, 0.10, 0.08, 0.035, 0.2, 33], [-0.33, 0.33, 0.09, 0.07, 0.03, 0.2, 41]];
/** How much of its height there is old reef. */
export const rocky = (x, z) => { let y = 0; for (const [cx, cz, rx, rz, high, flat, seed] of ROCKS) { const d0 = Math.hypot((x - cx) / rx, (z - cz) / rz); if (d0 > 1.6) continue; const a = Math.atan2(x - cx, z - cz), d = d0 / (1 + 0.13 * mottle(1.3 * Math.cos(a) + seed, 1.3 * Math.sin(a), seed)); if (d < 1.1) y += high * smooth(1.10, flat, d) * (1 + 0.20 * mottle(5.5 * x + seed, 5.5 * z, 2)); } return y; };
function made(x, z) {
    const rock = rocky(x, z), bare = smooth(0.030, 0.0, rock);
    // (Old reef is knobbed and pitted; sand lies in ripples, and drifts up against it.)
    let y = rock + (1 - bare) * (0.018 * mottle(15 * x, 15 * z, 5) + 0.008 * mottle(38 * x, 38 * z, 9)) + bare * (0.0032 * Math.sin(58 * x + 14 * z + 2.6 * mottle(4 * x, 4 * z, 1)) * (0.5 + 0.5 * mottle(3 * x, 3 * z, 7)) + 0.018 * mottle(1.6 * x, 1.6 * z, 3));
    // The hole down through the second, its lip worn round.
    const [hx, hz] = HOLE.at, d = Math.hypot(x - hx, z - hz), shelf = 0.148 + 0.05 * (x - hx) - 0.10 * (z - hz) + 0.004 * mottle(30 * x, 30 * z, 4), w = smooth(0.085, 0.045, d); y += (shelf - y) * w; const r = HOLE.r * (1 + 0.16 * mottle(3 * Math.atan2(x - hx, z - hz), 2, 5)); y -= HOLE.deep * smooth(1.22, 0.70, d / r) + 0.010 * smooth(2.1, 1.0, d / r); return y;
}
// (Worked out once on a net 4 mm wide: it is asked some millions of times.)
const X0 = -1.7, Z0 = -1.0, D = 0.004, NX = 901, NZ = 501; let net = null; const nets = () => { net = new Float32Array(NX * NZ); for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) net[j * NX + i] = made(X0 + i * D, Z0 + j * D); };
export function GROUND(x, z) { if (!net) nets(); const u = (x - X0) / D, v = (z - Z0) / D; if (!(u >= 0 && v >= 0 && u < NX - 1 && v < NZ - 1)) return made(x, z); const i = u | 0, j = v | 0, f = u - i, g = v - j, k = j * NX + i; return (net[k] * (1 - f) + net[k + 1] * f) * (1 - g) + (net[k + NX] * (1 - f) + net[k + NX + 1] * f) * g; }
export const WAY = (x, z) => { const e = 0.005, a = GROUND(x - e, z) - GROUND(x + e, z), b = GROUND(x, z - e) - GROUND(x, z + e), l = Math.sqrt(a * a + b * b + 4 * e * e); return [a / l, 2 * e / l, b / l]; };
