// Smooth noise, and the scattered hash under it.
const mix = (a, b, t) => a + (b - a) * t;
export const hash = (x, y, z) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647 ^ 0x5bd1e995); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** Smooth noise, -1 to 1. */
export function noise(x, y, z) {
    const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = x - i, g = y - j, h = z - k, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), w = h * h * (3 - 2 * h);
    const e = (a, b) => mix(hash(i, j + a, k + b), hash(i + 1, j + a, k + b), u);
    return 2 * mix(mix(e(0, 0), e(1, 0), v), mix(e(0, 1), e(1, 1), v), w) - 1;
}
