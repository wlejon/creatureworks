import { mottle as noise } from "../../bodies/noise.js";
const mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, over = (a, b, t) => a.map((v, i) => mix(v, b[i], Math.max(0, Math.min(1, t))));
// The bloom: a bulb the colour of an onion, twigs of roots, a green stalk; its thin parts have their own (bloom.js).
export const coat = {
        rough: 0.6, parts: true,
        at([x, y, z], [nx, ny, nz], on) {
            const ONION = [0.34, 0.19, 0.085], BARK = [0.16, 0.105, 0.06], GREEN = [0.12, 0.2, 0.045], CUP = [0.2, 0.26, 0.07], n1 = noise(6 * x, 6 * y, 6 * z), root = on(/^arm/);
            let c = over(ONION, [0.24, 0.08, 0.05], smooth(-0.2, 0.5, n1)); c = over(c, GREEN, smooth(0.38, 0.5, y) * (1 - root)); c = over(c, BARK, smooth(0.2, 0.7, root)); c = over(c, CUP, smooth(1.1, 1.15, y)); c = over(c, [0.012, 0.002, 0.004], smooth(1.185, 1.2, y + 0.02 * ny)); return [...c, 0];
        },
    };
