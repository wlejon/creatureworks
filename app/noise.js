// Smooth noise, and the scattered hash under it.
const mix = (a, b, t) => a + (b - a) * t;
export const hash = (x, y, z) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647 ^ 0x5bd1e995); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** Smooth noise, -1 to 1. */
export function noise(x, y, z) {
    const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = x - i, g = y - j, h = z - k, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), w = h * h * (3 - 2 * h);
    const e = (a, b) => mix(hash(i, j + a, k + b), hash(i + 1, j + a, k + b), u);
    return 2 * mix(mix(e(0, 0), e(1, 0), v), mix(e(0, 1), e(1, 1), v), w) - 1;
}
/**
 * The same for colour. `noise` is made of upright boxes, and a coat coloured by it shows them, stepped like brickwork: here its boxes
 * stand askew to the body, and two of them, askew to each other, are laid together, so that no edge of either is seen.
 */
export function mottle(x, y, z) {
    const a = noise(0.36 * x + 0.48 * y - 0.8 * z, -0.8 * x + 0.6 * y, 0.48 * x + 0.64 * y + 0.6 * z), b = noise(0.6 * x - 0.64 * y + 0.48 * z + 17.3, 0.8 * x + 0.48 * y - 0.36 * z + 5.1, 0.6 * y + 0.8 * z + 9.7);
    return 0.72 * (a + b);   // (as far up and down as the one alone goes)
}
