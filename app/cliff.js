// A sea cliff's surface: its top, its broken edge and its face, as one sheet that is bent over. What climbs it and what draws it ask the same thing.
//   on(x, s) -> [x, y, z]: s metres along it from where its top begins to bend: less than 0 inland, more down its face
//   facing(x, s) -> the way it faces; lies(s): how it is tilted for one going up it (0 on its top, -pi/2 on its face)
// The sea is toward +z, the edge by z = 0, its top at y = 0. Along the way that is climbed (x near 0) it is nearly even.
import { fine } from "./plume.js";
export const R = 0.7, BEND = R * Math.PI / 2, SEA = -46;
const smooth = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
const sheet = (s) => { if (s <= 0) return [0, s - R, 1, 0]; const a = Math.min(s / R, Math.PI / 2), more = Math.max(0, s - BEND); return [-R + R * Math.cos(a) - more, -R + R * Math.sin(a), Math.cos(a), Math.sin(a)]; };
export const lies = (s) => -Math.max(0, Math.min(Math.PI / 2, s / R));
/** How far its rock stands out: broad buttresses and gullies, beds of rock one on another that dip to one side, each with its ledge; its top rolls. */
function out(x, s) {
    const wild = smooth(1.6, 9, Math.hypot(x, 0.35 * Math.max(0, s - 16), 0.5 * Math.max(0, -s - 9))), down = smooth(0, 3, s);
    const broad = fine([x / 17, s / 26, 3], 2) * 3.4 + fine([x / 6, s / 8, 8], 2) * 0.9, top = fine([x / 14, s / 14, 21], 2) * 0.9 + fine([x / 3.5, s / 3.5, 5], 2) * 0.12;
    const bed = (s + 0.13 * x + 0.5 * fine([x / 9, s / 9, 14], 2)) / 1.15, k = Math.floor(bed), f = bed - k, step = (fine([k * 3.7, x / 5, 1], 1) * 0.5 + 0.12) * (1 - smooth(0.82, 1, f)) + 0.14 * f;
    const crack = -0.22 * smooth(0.06, 0, Math.abs(fine([x / 2.6, s / 14, 30], 2)));
    return mix(0.05 * fine([x / 1.3, s / 1.3, 5], 2) + 0.05 * step * down, mix(top, broad + 0.75 * step + crack, down), wild) + 0.012 * fine([x * 3, s * 3, 2], 2);
}
/** How far out to sea its line stands there: back into a bay either side, then out in two heads. */
export const coast = (x) => { const a = Math.abs(x), far = smooth(7, 60, a); return far * (-9 + 7 * fine([x / 42, 4, 7], 1) + 4 * fine([x / 15, 9, 2], 1)) + 46 * smooth(62, 120, a) * (x > 0 ? 1 : 0.72); };
export function on(x, s) { const [y, z, ny, nz] = sheet(s), h = out(x, s); return [x, y + h * ny, z + h * nz + coast(x)]; }
export function facing(x, s, e = 0.06) { const a = on(x + e, s), b = on(x - e, s), c = on(x, s + e), d = on(x, s - e), u = a.map((v, k) => v - b[k]), w = c.map((v, k) => v - d[k]), n = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]], l = Math.hypot(...n); return n.map((v) => v / l); }
/** How far a place is out of it, near the way that is climbed: less than 0 inside. */
export function clear(p) { const s = p[1] > -R && p[2] < -R ? p[2] + R : p[1] > -R || p[2] > -R && p[1] > -R ? R * Math.atan2(Math.max(0, p[2] + R), Math.max(1e-6, p[1] + R)) : BEND - R - p[1], q = on(p[0], s), n = facing(p[0], s); return p.reduce((v, c, k) => v + (c - q[k]) * n[k], 0); }
