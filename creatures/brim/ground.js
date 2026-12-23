// The stone Brim is on: a low boss that the drip over it has built, a causeway of the same stone that leads to it, and round both a still pool. How high it is at any place: asked by its foot (motion.js), by the
// judges, and by the card, which has the same sums (LAND).
/** Where the water's face is; what the drop falls from: its tip (the drop hangs under it). */
export const LEVEL = -0.022, TIP = [0, 0.500, 0];
/** Where else it drips, into the pool: x, z, when first, how often. */
export const DRIPS = [[0.36, -0.22, 1.9, 9.7], [-0.52, 0.34, 5.6, 11.3], [0.62, 0.20, 9.1, 13.1], [-0.30, -0.42, 3.7, 12.1], [0.22, 0.42, 16.3, 14.9], [1.0, -0.7, 0.6, 7.9]];
export const falls = (time) => DRIPS.flatMap(([x, z, t0, every], i) => { const l = []; for (let t = t0; t < time; t += every) l.push({ x, z, t, i }); return l; });
const WAY = [[-1.60, -0.42], [-1.00, -0.20], [-0.60, -0.055], [-0.28, 0.012], [0.02, 0.018]];
const step = (a, b, t) => { const u = Math.max(0, Math.min(1, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
/** How far a place is from the middle of the way (m). */
export const off = (x, z) => { let d = 9; for (let i = 0; i + 1 < WAY.length; i++) { const [a, b] = WAY[i], [c, e] = WAY[i + 1], u = Math.max(0, Math.min(1, ((x - a) * (c - a) + (z - b) * (e - b)) / ((c - a) ** 2 + (e - b) ** 2))); d = Math.min(d, Math.hypot(x - a - u * (c - a), z - b - u * (e - b))); } return d; };
export const GROUND = (x, z) => { const s = step(0.270, 0.105, off(x, z) + 0.012 * Math.sin(9 * x + 1) * Math.sin(11 * z)); return -0.062 + 0.064 * s + 0.024 * Math.exp(-(x * x + z * z) / 0.0110) * s + 0.0010 * s * (Math.sin(33 * x + 2) + Math.sin(29 * z + 21 * x)); };
export const NORMAL = (x, z) => { const e = 0.004, a = GROUND(x - e, z) - GROUND(x + e, z), b = GROUND(x, z - e) - GROUND(x, z + e), l = Math.hypot(a, 2 * e, b); return [a / l, 2 * e / l, b / l]; };
const f = (v) => v.toFixed(5);
export const LAND = `
fn off_way(p: vec2<f32>) -> f32 {
    var d = 9.0;
    ${WAY.slice(1).map(([c, e], i) => { const [a, b] = WAY[i]; return `{ let a = vec2<f32>(${f(a)}, ${f(b)}); let w = vec2<f32>(${f(c - a)}, ${f(e - b)}); let u = clamp(dot(p - a, w) / dot(w, w), 0.0, 1.0); d = min(d, length(p - a - w * u)); }`; }).join('\n    ')}
    return d;
}
fn land(p: vec2<f32>) -> f32 { let s = smoothstep(0.270, 0.105, off_way(p) + 0.012 * sin(9.0 * p.x + 1.0) * sin(11.0 * p.y)); return -0.062 + 0.064 * s + 0.024 * exp(-dot(p, p) / 0.0110) * s + 0.0010 * s * (sin(33.0 * p.x + 2.0) + sin(29.0 * p.y + 21.0 * p.x)); }`;
